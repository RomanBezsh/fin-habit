using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Achievements;

public class UserAchievement : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid AchievementId { get; set; }
    public DateTimeOffset UnlockedAt { get; set; }
}
