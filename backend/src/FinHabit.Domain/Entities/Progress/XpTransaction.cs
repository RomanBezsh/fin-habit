using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Progress;

public class XpTransaction : BaseEntity
{
    public Guid UserId { get; set; }
    public int Amount { get; set; }
    public XpSourceType SourceType { get; set; }
    public Guid SourceId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
