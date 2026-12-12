using FinHabit.Domain.Common;
using FinHabit.Domain.Enums;

namespace FinHabit.Domain.Entities.Learning;

public class Quiz : BaseEntity
{
    public Guid? LessonId { get; set; }
    public string Title { get; set; } = string.Empty;
    public QuizType Type { get; set; }
    public int PassingScore { get; set; }
}
