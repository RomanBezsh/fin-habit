using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Finance;

public sealed class FinancialOperation : BaseEntity
{
    public Guid UserId { get; set; }
    public required string Type { get; set; }
    public decimal Amount { get; set; }
    public required string Category { get; set; }
    public required string Comment { get; set; }
    public DateOnly Date { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
