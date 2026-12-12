using System.Text;
using FinHabit.Application.Abstractions.Authentication;
using FinHabit.Application.Abstractions.Persistence;
using FinHabit.Infrastructure.Authentication;
using FinHabit.Infrastructure.Authentication.Telegram;
using FinHabit.Infrastructure.Persistence;
using FinHabit.Infrastructure.Persistence.Repositories;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

namespace FinHabit.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connection = configuration.GetConnectionString("FinHabit")
            ?? throw new InvalidOperationException("Set ConnectionStrings:FinHabit.");
        var botToken = configuration["Telegram:BotToken"];
        if (string.IsNullOrWhiteSpace(botToken))
        {
            throw new InvalidOperationException("Set Telegram:BotToken.");
        }

        var signingKey = Encoding.UTF8.GetBytes(configuration["Jwt:SigningKey"] ?? string.Empty);
        if (signingKey.Length < 32)
        {
            throw new InvalidOperationException("Set Jwt:SigningKey to an independent secret of at least 32 bytes.");
        }

        const string issuer = "FinHabit.Api";
        const string audience = "FinHabit.Frontend";
        var key = new SymmetricSecurityKey(signingKey);

        services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connection));
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddSingleton<ITelegramAuthService>(provider =>
            new TelegramAuthService(botToken, provider.GetRequiredService<TimeProvider>()));
        services.AddSingleton<IJwtTokenService>(provider =>
            new JwtTokenService(issuer, audience, key, provider.GetRequiredService<TimeProvider>()));

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
        {
            options.MapInboundClaims = false;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidIssuer = issuer,
                ValidAudience = audience,
                IssuerSigningKey = key,
                ValidateIssuerSigningKey = true,
                ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                ClockSkew = TimeSpan.FromSeconds(30)
            };
        });

        return services;
    }
}
