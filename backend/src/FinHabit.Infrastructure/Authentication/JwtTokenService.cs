using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using FinHabit.Application.Abstractions.Authentication;
using Microsoft.IdentityModel.Tokens;

namespace FinHabit.Infrastructure.Authentication;

internal sealed class JwtTokenService(
    string issuer, string audience, SymmetricSecurityKey key, TimeProvider clock) : IJwtTokenService
{
    public string Issue(Guid userId)
    {
        var now = clock.GetUtcNow();
        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: [new Claim(JwtRegisteredClaimNames.Sub, userId.ToString())],
            notBefore: now.UtcDateTime,
            expires: now.AddHours(1).UtcDateTime,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
