using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Progress;

public class UserActivity : BaseEntity
{
    public Guid UserId { get; set; }
    public DateOnly ActivityDate { get; set; }
}
