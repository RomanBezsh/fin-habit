namespace FinHabit.Infrastructure.Persistence;

public sealed record CourseRow(string Id, int Version, string Payload);

public sealed class LessonCompletion
{
    public Guid UserId { get; set; }
    public required string CourseId { get; set; }
    public required string LessonId { get; set; }
    public int Xp { get; set; }
    public DateTimeOffset CompletedAt { get; set; }
}
