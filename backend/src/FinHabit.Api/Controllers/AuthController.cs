using System.ComponentModel.DataAnnotations;
using FinHabit.Application.Features.Auth;
using Microsoft.AspNetCore.Mvc;

namespace FinHabit.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(TelegramLoginHandler handler) : ControllerBase
{
    [HttpPost("telegram")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<ActionResult<TelegramLoginResult>> Login(
        TelegramLoginRequest request, CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(request.InitData, cancellationToken);
        return result is null ? Unauthorized() : Ok(result);
    }
}

public sealed record TelegramLoginRequest([Required, StringLength(8192)] string InitData);
