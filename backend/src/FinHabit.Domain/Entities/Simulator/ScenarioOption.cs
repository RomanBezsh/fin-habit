using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Simulator;

public class ScenarioOption : BaseEntity
{
    public Guid ScenarioId { get; set; }
    public string Text { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
    public int Order { get; set; }
}
