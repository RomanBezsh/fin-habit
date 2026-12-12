using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Users;

public class User : BaseEntity
{
    public long TelegramId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string? LastName { get; set; }
    public string? Username { get; set; }
    public string? PhotoUrl { get; set; }
    public LearningGoal? LearningGoal { get; set; }
    public KnowledgeLevel? KnowledgeLevel { get; set; }
    public bool IsOnboardingCompleted { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset LastLoginAt { get; set; }

    public UserSettings? Settings { get; set; }
}
