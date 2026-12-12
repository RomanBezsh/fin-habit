using FinHabit.Application.Abstractions.Authentication;
using FinHabit.Application.Abstractions.Persistence;
using FinHabit.Domain.Entities.Users;
using FinHabit.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace FinHabit.Infrastructure.Persistence.Repositories;

internal sealed class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> FindAsync(Guid id, CancellationToken cancellationToken) =>
        db.Users.AsNoTracking().SingleOrDefaultAsync(user => user.Id == id, cancellationToken);

    public async Task<Guid> SaveTelegramLoginAsync(
        TelegramIdentity identity, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var user = await FindByTelegramIdAsync(identity.Id, cancellationToken);
        if (user is null)
        {
            user = new User
            {
                Id = Guid.NewGuid(),
                TelegramId = identity.Id,
                CreatedAt = now,
                Settings = new UserSettings { Language = "uk", Currency = "UAH", TimeZone = "Europe/Kyiv" }
            };
            db.Users.Add(user);
        }

        UpdateProfile(user, identity, now);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (
            exception.InnerException is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: UserConfiguration.TelegramIdIndex
            })
        {
            // Another request registered the same Telegram user first.
            db.ChangeTracker.Clear();
            user = await FindByTelegramIdAsync(identity.Id, cancellationToken) ?? throw new InvalidOperationException(
                "The Telegram user disappeared during concurrent registration.", exception);
            UpdateProfile(user, identity, now);
            await db.SaveChangesAsync(cancellationToken);
        }

        return user.Id;
    }

    private Task<User?> FindByTelegramIdAsync(long id, CancellationToken cancellationToken) =>
        db.Users.SingleOrDefaultAsync(user => user.TelegramId == id, cancellationToken);

    private static void UpdateProfile(User user, TelegramIdentity identity, DateTimeOffset now)
    {
        user.FirstName = identity.FirstName;
        user.LastName = identity.LastName;
        user.Username = identity.Username;
        user.PhotoUrl = identity.PhotoUrl;
        user.LastLoginAt = now;
    }
}
