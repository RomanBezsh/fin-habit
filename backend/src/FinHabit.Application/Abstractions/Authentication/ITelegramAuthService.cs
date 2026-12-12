namespace FinHabit.Application.Abstractions.Authentication;

public record TelegramIdentity(long Id, string FirstName, string? LastName, string? Username, string? PhotoUrl);

public interface ITelegramAuthService
{
    TelegramIdentity? Validate(string initData);
}
