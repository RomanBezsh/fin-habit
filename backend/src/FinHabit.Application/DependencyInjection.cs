using FinHabit.Application.Features.Auth;
using FinHabit.Application.Features.Users;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace FinHabit.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.AddScoped<TelegramLoginHandler>();
        services.AddScoped<GetCurrentUserHandler>();
        return services;
    }
}
