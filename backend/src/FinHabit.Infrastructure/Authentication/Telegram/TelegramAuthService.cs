using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using FinHabit.Application.Abstractions.Authentication;

namespace FinHabit.Infrastructure.Authentication.Telegram;

internal sealed class TelegramAuthService(string botToken, TimeProvider clock) : ITelegramAuthService
{
    private static readonly TimeSpan MaxAge = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan FutureTolerance = TimeSpan.FromSeconds(30);
    private readonly byte[] secret = HMACSHA256.HashData("WebAppData"u8, Encoding.UTF8.GetBytes(botToken));

    public TelegramIdentity? Validate(string initData)
    {
        var fields = new SortedDictionary<string, string>(StringComparer.Ordinal);
        foreach (var pair in initData.Split('&'))
        {
            var separator = pair.IndexOf('=');
            if (separator <= 0 || !fields.TryAdd(
                WebUtility.UrlDecode(pair[..separator]), WebUtility.UrlDecode(pair[(separator + 1)..])))
            {
                return null;
            }
        }

        if (!fields.Remove("hash", out var hash) || hash.Length != 64)
        {
            return null;
        }

        Span<byte> suppliedHash = stackalloc byte[32];
        if (Convert.FromHexString(hash.AsSpan(), suppliedHash, out _, out _) != System.Buffers.OperationStatus.Done)
        {
            return null;
        }

        var checkString = string.Join('\n', fields.Select(field => $"{field.Key}={field.Value}"));
        var expectedHash = HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes(checkString));
        if (!CryptographicOperations.FixedTimeEquals(expectedHash, suppliedHash) ||
            !fields.TryGetValue("auth_date", out var authDate) ||
            !long.TryParse(authDate, NumberStyles.None, CultureInfo.InvariantCulture, out var timestamp) ||
            !fields.TryGetValue("user", out var userJson))
        {
            return null;
        }

        var now = clock.GetUtcNow();
        if (timestamp < (now - MaxAge).ToUnixTimeSeconds() ||
            timestamp > (now + FutureTolerance).ToUnixTimeSeconds())
        {
            return null;
        }

        try
        {
            var user = JsonSerializer.Deserialize<TelegramUser>(userJson);
            return user is { Id: > 0 } && !string.IsNullOrWhiteSpace(user.FirstName)
                ? new TelegramIdentity(user.Id, user.FirstName, user.LastName, user.Username, user.PhotoUrl)
                : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private sealed record TelegramUser(
        [property: JsonPropertyName("id")] long Id,
        [property: JsonPropertyName("first_name")] string FirstName,
        [property: JsonPropertyName("last_name")] string? LastName,
        [property: JsonPropertyName("username")] string? Username,
        [property: JsonPropertyName("photo_url")] string? PhotoUrl);
}
