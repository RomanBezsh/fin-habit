using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class Question : BaseEntity
{
    public Guid QuizId { get; set; }
    public string Text { get; set; } = string.Empty;
    public string? Explanation { get; set; }
    public int Order { get; set; }
}
