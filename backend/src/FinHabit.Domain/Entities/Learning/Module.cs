using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class Module : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Order { get; set; }
    public bool IsPublished { get; set; }
}
