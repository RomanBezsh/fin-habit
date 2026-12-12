using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class LessonStep : BaseEntity
{
    public Guid LessonId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int Order { get; set; }
    public string? ImageUrl { get; set; }
}
