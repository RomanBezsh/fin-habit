using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;

if (args.Length != 1) throw new ArgumentException("Specify the path to course.json.");
var json = await File.ReadAllTextAsync(args[0]);
var course = JsonSerializer.Deserialize<Course>(json, JsonSerializerOptions.Web)
    ?? throw new InvalidDataException();
var connection = Environment.GetEnvironmentVariable("FINHABIT_COURSE_DB")
    ?? throw new InvalidOperationException("FINHABIT_COURSE_DB is missing.");
await using var db = new CurriculumDb(new DbContextOptionsBuilder<CurriculumDb>()
    .UseNpgsql(connection).Options);
// Only for this standalone importer. Use a migration in an existing application.
await db.Database.ExecuteSqlRawAsync("""
    CREATE TABLE IF NOT EXISTS "FinHabitCourses" (
        "Id" text NOT NULL, "Version" integer NOT NULL,
        "Payload" jsonb NOT NULL, PRIMARY KEY ("Id", "Version")
    )
    """);
Console.WriteLine(await CourseImport.SaveAsync(db, course, json) ? "Inserted" : "Unchanged");
db.ChangeTracker.Clear();
var saved = await db.Courses.SingleAsync(x => x.Id == course.Id && x.Version == course.Version);
if (!JsonNode.DeepEquals(JsonNode.Parse(json), JsonNode.Parse(saved.Payload)))
    throw new InvalidDataException("Round trip failed.");
Console.WriteLine($"Verified {course.Modules.SelectMany(m => m.Lessons).Count()} lessons.");

public sealed record Course(string Id, int Version, string Language, string Currency,
    int MinAge, int MaxAge, string Title, string Notice, Module[] Modules);
public sealed record Module(string Id, int Order, string Title, string Outcome, Lesson[] Lessons);
public sealed record Lesson(string Id, int Order, string Title, string Objective, Exercise Practice,
    Source[] Sources, int DurationMinutes, int Xp, string Theory, Example[] Examples,
    string[] Takeaways, Question[] Questions);
public sealed record Exercise(string Task, string Solution);
public sealed record Source(string Id, string Title, string Url);
public sealed record Example(string Scenario, string Kind);
public sealed record Question(string Id, string Prompt, Option[] Options, string CorrectOptionId, string Explanation);
public sealed record Option(string Id, string Text);
public sealed record CourseRow(string Id, int Version, string Payload);

public sealed class CurriculumDb(DbContextOptions<CurriculumDb> options) : DbContext(options)
{
    public DbSet<CourseRow> Courses => Set<CourseRow>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var entity = modelBuilder.Entity<CourseRow>();
        entity.ToTable("FinHabitCourses");
        entity.HasKey(x => new { x.Id, x.Version });
        entity.Property(x => x.Payload).HasColumnType("jsonb");
    }
}

public static class CourseImport
{
    public static async Task<bool> SaveAsync(CurriculumDb db, Course course, string json)
    {
        if (!JsonNode.DeepEquals(JsonNode.Parse(json),
                JsonSerializer.SerializeToNode(course, JsonSerializerOptions.Web)))
            throw new InvalidDataException("DTO and input disagree.");
        if (course.Modules.Length != 8 || course.Modules.Any(m => m.Lessons.Length != 5)
            || course.Modules.SelectMany(m => m.Lessons).Any(l =>
                l.Xp != 50 || l.DurationMinutes is < 3 or > 5 ||
                l.Questions.Length is < 3 or > 5 ||
                l.Questions.Any(q => q.Options.Count(o => o.Id == q.CorrectOptionId) != 1)))
            throw new InvalidDataException("Invalid lesson structure.");
        var row = await db.Courses.FindAsync(course.Id, course.Version);
        if (row is not null)
        {
            if (!JsonNode.DeepEquals(JsonNode.Parse(json), JsonNode.Parse(row.Payload)))
                throw new InvalidDataException("Version conflict. Increment the course version.");
            return false;
        }
        db.Courses.Add(new CourseRow(course.Id, course.Version, json));
        await db.SaveChangesAsync();
        return true;
    }
}
