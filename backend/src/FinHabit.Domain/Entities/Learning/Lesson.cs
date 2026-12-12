using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class Lesson : BaseEntity
{
    public Guid ModuleId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int XpReward { get; set; }
    public int Order { get; set; }
    public bool IsPublished { get; set; }
}
