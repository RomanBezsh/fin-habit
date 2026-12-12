using System.IdentityModel.Tokens.Jwt;
using FinHabit.Application.Features.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FinHabit.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/users")]
public sealed class UsersController(GetCurrentUserHandler handler) : ControllerBase
{
    [HttpGet("me")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<ActionResult<CurrentUserDto>> GetMe(CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var userId))
        {
            return Unauthorized();
        }

        var user = await handler.HandleAsync(userId, cancellationToken);
        return user is null ? NotFound() : Ok(user);
    }
}
