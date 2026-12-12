namespace FinHabit.Application.Abstractions.Authentication;

public interface IJwtTokenService
{
    string Issue(Guid userId);
}
