using FinHabit.Application.Abstractions.Persistence;
using FinHabit.Domain.Enums;

namespace FinHabit.Application.Features.Users;

public record CurrentUserDto(
    Guid Id, long TelegramId, string FirstName, string? LastName,
    string? Username, string? PhotoUrl, bool IsOnboardingCompleted,
    LearningGoal? LearningGoal, KnowledgeLevel? KnowledgeLevel);

public sealed class GetCurrentUserHandler(IUserRepository users)
{
    public async Task<CurrentUserDto?> HandleAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await users.FindAsync(userId, cancellationToken);
        return user is null ? null : new CurrentUserDto(
            user.Id, user.TelegramId, user.FirstName, user.LastName, user.Username,
            user.PhotoUrl, user.IsOnboardingCompleted, user.LearningGoal, user.KnowledgeLevel);
    }
}
