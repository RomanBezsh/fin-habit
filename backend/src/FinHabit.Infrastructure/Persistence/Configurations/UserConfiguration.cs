using FinHabit.Domain.Entities.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FinHabit.Infrastructure.Persistence.Configurations;

internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    internal const string TelegramIdIndex = "IX_Users_TelegramId";

    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasIndex(user => user.TelegramId).IsUnique().HasDatabaseName(TelegramIdIndex);
        builder.HasOne(user => user.Settings)
            .WithOne(settings => settings.User)
            .HasForeignKey<UserSettings>(settings => settings.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
