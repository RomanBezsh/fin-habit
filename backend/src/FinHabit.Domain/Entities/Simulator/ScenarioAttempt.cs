using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Simulator;

public class ScenarioAttempt : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid ScenarioId { get; set; }
    public Guid SelectedOptionId { get; set; }
    public DateTimeOffset CompletedAt { get; set; }
}
