using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class QuizAttemptAnswer : BaseEntity
{
    public Guid AttemptId { get; set; }
    public Guid QuestionId { get; set; }
    public Guid AnswerOptionId { get; set; }
    public bool IsCorrect { get; set; }
}
