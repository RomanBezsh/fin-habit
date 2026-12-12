using FinHabit.Application.Abstractions.Authentication;
using FinHabit.Application.Abstractions.Persistence;

namespace FinHabit.Application.Features.Auth;

public record TelegramLoginResult(string AccessToken);

public sealed class TelegramLoginHandler(
    ITelegramAuthService telegram,
    IUserRepository users,
    IJwtTokenService tokens,
    TimeProvider clock)
{
    public async Task<TelegramLoginResult?> HandleAsync(string initData, CancellationToken cancellationToken)
    {
        var identity = telegram.Validate(initData);
        if (identity is null)
        {
            return null;
        }

        var userId = await users.SaveTelegramLoginAsync(identity, clock.GetUtcNow(), cancellationToken);
        return new TelegramLoginResult(tokens.Issue(userId));
    }
}
