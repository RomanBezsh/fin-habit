using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class QuizAttempt : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid QuizId { get; set; }
    public int CorrectAnswers { get; set; }
    public int TotalQuestions { get; set; }
    public int Score { get; set; }
    public bool IsPassed { get; set; }
    public DateTimeOffset CompletedAt { get; set; }
}
