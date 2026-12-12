using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Finance;

public class FinancialGoal : BaseEntity
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal TargetAmount { get; set; }
    public decimal InitialAmount { get; set; }
    public DateOnly? TargetDate { get; set; }
    public FinancialGoalStatus Status { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
