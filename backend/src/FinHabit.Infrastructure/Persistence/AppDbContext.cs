using FinHabit.Domain.Entities.Finance;
using FinHabit.Domain.Entities.Users;
using Microsoft.EntityFrameworkCore;

namespace FinHabit.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<UserSettings> UserSettings => Set<UserSettings>();

    public DbSet<FinancialOperation> FinancialOperations => Set<FinancialOperation>();
    public DbSet<FinancialGoal> FinancialGoals => Set<FinancialGoal>();

    public DbSet<CourseRow> Courses => Set<CourseRow>();
    public DbSet<LessonCompletion> Completions => Set<LessonCompletion>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var operations = modelBuilder.Entity<FinancialOperation>();
        operations.HasOne<User>().WithMany().HasForeignKey(x => x.UserId);
        operations.HasIndex(x => new { x.UserId, x.Date });
        operations.Property(x => x.Amount).HasPrecision(12, 2);
        operations.Property(x => x.Type).HasMaxLength(7);
        operations.Property(x => x.Category).HasMaxLength(50);
        operations.Property(x => x.Comment).HasMaxLength(300);

        var goals = modelBuilder.Entity<FinancialGoal>();
        goals.HasOne<User>().WithMany().HasForeignKey(x => x.UserId);
        goals.Property(x => x.Title).HasMaxLength(80);
        goals.Property(x => x.Target).HasPrecision(12, 2);
        goals.Property(x => x.Saved).HasPrecision(12, 2);
        goals.Property(x => x.Contribution).HasPrecision(12, 2);

        var courses = modelBuilder.Entity<CourseRow>();
        courses.ToTable("FinHabitCourses");
        courses.HasKey(c => new { c.Id, c.Version });
        courses.Property(c => c.Payload).HasColumnType("jsonb");

        var completions = modelBuilder.Entity<LessonCompletion>();
        completions.ToTable("LessonCompletions");
        completions.HasKey(x => new { x.UserId, x.CourseId, x.LessonId });
        completions.HasOne<User>().WithMany().HasForeignKey(x => x.UserId);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
