using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Finance;

public sealed class FinancialGoal : BaseEntity
{
    public Guid UserId { get; set; }
    public required string Title { get; set; }
    public decimal Target { get; set; }
    public decimal Saved { get; set; }
    public decimal Contribution { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
