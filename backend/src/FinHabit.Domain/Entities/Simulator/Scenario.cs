using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Simulator;

public class Scenario : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Question { get; set; } = string.Empty;
    public Difficulty Difficulty { get; set; }
    public int DurationMinutes { get; set; }
    public int Order { get; set; }
    public bool IsPublished { get; set; }
}
