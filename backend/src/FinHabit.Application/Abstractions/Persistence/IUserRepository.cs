using FinHabit.Application.Abstractions.Authentication;
using FinHabit.Domain.Entities.Users;

namespace FinHabit.Application.Abstractions.Persistence;

public interface IUserRepository
{
    Task<Guid> SaveTelegramLoginAsync(TelegramIdentity identity, DateTimeOffset now, CancellationToken cancellationToken);
    Task<User?> FindAsync(Guid id, CancellationToken cancellationToken);
}
