using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using FinHabit.Application.Features.Learning;
using FinHabit.Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FinHabit.Api.Controllers;

[ApiController]
[Route("api/learning")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class LearningController(AppDbContext db) : ControllerBase
{
    private const string CourseId = "finhabit-ua-01";

    private async Task<Course?> LoadCourse(CancellationToken ct)
    {
        var json = await db.Courses.AsNoTracking().Where(x => x.Id == CourseId)
            .OrderByDescending(x => x.Version).Select(x => x.Payload).FirstOrDefaultAsync(ct);
        return json is null ? null : JsonSerializer.Deserialize<Course>(json, JsonSerializerOptions.Web);
    }

    private Guid? UserId => Guid.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id)
        ? id : null;

    [HttpGet]
    public async Task<IActionResult> Catalog(CancellationToken ct)
    {
        var userId = UserId;
        if (Request.Headers.ContainsKey("Authorization") && userId is null) return Unauthorized();
        var course = await LoadCourse(ct);
        if (course is null) return NotFound();
        var progress = userId is null ? [] : await db.Completions.AsNoTracking()
            .Where(x => x.CourseId == course.Id && x.UserId == userId)
            .Select(x => new { x.LessonId, x.Xp }).ToListAsync(ct);
        return Ok(new
        {
            course.Id, course.Version, course.Title, course.Notice,
            signedIn = userId.HasValue,
            completed = progress.Select(x => x.LessonId),
            xp = progress.Sum(x => x.Xp),
            modules = course.Modules.Select(m => new
            {
                m.Id, m.Title, m.Order, m.Outcome,
                lessons = m.Lessons.Select(l => new { l.Id, l.Title, l.Order, l.DurationMinutes, l.Xp })
            })
        });
    }

    [HttpGet("lessons/{lessonId}")]
    public async Task<IActionResult> GetLesson(string lessonId, CancellationToken ct)
    {
        var course = await LoadCourse(ct);
        var lesson = course?.Modules.SelectMany(m => m.Lessons).FirstOrDefault(l => l.Id == lessonId);
        if (lesson is null || course is null) return NotFound();
        return Ok(new
        {
            course.Version, lesson.Id, lesson.Title, lesson.Objective, lesson.Theory,
            lesson.Practice, lesson.Examples, lesson.Takeaways, lesson.Sources,
            lesson.DurationMinutes, lesson.Xp,
            questions = lesson.Questions.Select(q => new { q.Id, q.Prompt, q.Options })
        });
    }

    public sealed record Submission(int Version, Dictionary<string, string> Answers);

    [HttpPost("lessons/{lessonId}/quiz")]
    public async Task<IActionResult> Quiz(string lessonId, Submission submission, CancellationToken ct)
    {
        var userId = UserId;
        if (Request.Headers.ContainsKey("Authorization") && userId is null) return Unauthorized();
        var course = await LoadCourse(ct);
        var lesson = course?.Modules.SelectMany(m => m.Lessons).FirstOrDefault(l => l.Id == lessonId);
        if (lesson is null || course is null) return NotFound();
        if (submission.Version != course.Version) return Conflict();
        if (submission.Answers.Count != lesson.Questions.Length || lesson.Questions.Any(q =>
            !submission.Answers.TryGetValue(q.Id, out var answer) || !q.Options.Any(o => o.Id == answer)))
            return BadRequest();

        var feedback = lesson.Questions.Select(q => new
        {
            q.Id, correct = submission.Answers[q.Id] == q.CorrectOptionId, q.Explanation
        }).ToArray();
        var passed = feedback.All(x => x.correct);
        var awardedXp = 0;
        if (passed && userId is Guid id)
        {
            // Parallel submissions and retries must never award XP twice.
            var inserted = await db.Database.ExecuteSqlInterpolatedAsync($"""
                INSERT INTO "LessonCompletions" ("UserId", "CourseId", "LessonId", "Xp", "CompletedAt")
                VALUES ({id}, {course.Id}, {lesson.Id}, {lesson.Xp}, {DateTimeOffset.UtcNow})
                ON CONFLICT ("UserId", "CourseId", "LessonId") DO NOTHING
                """, ct);
            awardedXp = inserted * lesson.Xp;
        }
        return Ok(new { passed, feedback, awardedXp });
    }
}
