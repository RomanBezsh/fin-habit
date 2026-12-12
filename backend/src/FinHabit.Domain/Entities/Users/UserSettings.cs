namespace FinHabit.Domain.Entities.Users;

public class UserSettings
{
    public Guid UserId { get; set; }
    public string Language { get; set; } = string.Empty;
    public string Currency { get; set; } = string.Empty;
    public string TimeZone { get; set; } = string.Empty;
    public bool RemindersEnabled { get; set; }
    public TimeOnly? ReminderTime { get; set; }

    public User User { get; set; } = null!;
}
