using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Finance;

public class GoalContribution : BaseEntity
{
    public Guid FinancialGoalId { get; set; }
    public decimal Amount { get; set; }
    public string? Comment { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
