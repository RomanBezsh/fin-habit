using System.Text.Json.Serialization;
using FinHabit.Domain.Common;

namespace FinHabit.Domain.Entities.Learning;

public class AnswerOption : BaseEntity
{
    public Guid QuestionId { get; set; }
    public string Text { get; set; } = string.Empty;

    [JsonIgnore]
    public bool IsCorrect { get; set; }
    public int Order { get; set; }
}
