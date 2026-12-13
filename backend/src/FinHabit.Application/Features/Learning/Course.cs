namespace FinHabit.Application.Features.Learning;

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
