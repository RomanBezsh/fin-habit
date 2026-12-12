using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Finance;

public class Category : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public TransactionType Type { get; set; }
    public string? Icon { get; set; }
    public string? Color { get; set; }
}
