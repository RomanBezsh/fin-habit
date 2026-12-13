using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.IdentityModel.Tokens.Jwt;
using FinHabit.Domain.Entities.Finance;
using FinHabit.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FinHabit.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/finance")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class FinanceController(AppDbContext db) : ControllerBase
{
    private Guid? Owner => Guid.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id)
        ? id : null;

    public record OperationInput(
        [Required, RegularExpression("^(income|expense)$")] string Type,
        decimal Amount,
        [Required, MaxLength(50)] string Category,
        [MaxLength(300)] string? Comment,
        DateOnly Date);

    public record GoalInput([Required, MaxLength(80)] string Title,
        decimal Target, decimal Saved, decimal Contribution);

    private static bool ValidMoney(decimal value) =>
        value is >= 0 and <= 9999999999.99m && decimal.Round(value, 2) == value;

    [HttpGet]
    public async Task<IActionResult> Overview([FromQuery] string month, CancellationToken ct)
    {
        if (Owner is not Guid userId) return Unauthorized();
        if (!DateOnly.TryParseExact(month + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var start) || start.Year is < 1900 or > 9998)
            return BadRequest();

        var end = start.AddMonths(1);
        var since = start.AddMonths(-5);
        var entries = db.FinancialOperations.AsNoTracking().Where(x => x.UserId == userId);
        var operations = await entries.Where(x => x.Date >= start && x.Date < end)
            .OrderByDescending(x => x.Date).ThenByDescending(x => x.CreatedAt)
            .Select(x => new { x.Id, x.Type, x.Amount, x.Category, x.Comment, x.Date }).ToListAsync(ct);
        var trend = await entries.Where(x => x.Date >= since && x.Date < start)
            .GroupBy(x => new { x.Date.Year, x.Date.Month })
            .Select(g => new
            {
                g.Key.Year, g.Key.Month,
                Income = g.Sum(x => x.Type == "income" ? x.Amount : 0),
                Expense = g.Sum(x => x.Type == "expense" ? x.Amount : 0)
            }).ToListAsync(ct);
        var goals = await db.FinancialGoals.AsNoTracking().Where(x => x.UserId == userId)
            .OrderBy(x => x.CreatedAt)
            .Select(x => new { x.Id, x.Title, x.Target, x.Saved, x.Contribution }).ToListAsync(ct);
        return Ok(new { operations, trend, goals });
    }

    [HttpPost("operations")]
    [HttpPut("operations/{id:guid}")]
    public async Task<IActionResult> SaveOperation([FromRoute] Guid? id, [FromBody] OperationInput input,
        CancellationToken ct)
    {
        if (Owner is not Guid userId) return Unauthorized();
        if (!ValidMoney(input.Amount) || input.Amount == 0 || input.Date.Year is < 1900 or > 9998)
            return BadRequest();

        var operation = id is null
            ? new FinancialOperation { UserId = userId, Type = input.Type, Category = input.Category,
                Comment = "", CreatedAt = DateTimeOffset.UtcNow }
            : await db.FinancialOperations.SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, ct);
        if (operation is null) return NotFound();
        operation.Type = input.Type;
        operation.Amount = input.Amount;
        operation.Category = input.Category.Trim();
        operation.Comment = input.Comment?.Trim() ?? "";
        operation.Date = input.Date;
        if (id is null) db.FinancialOperations.Add(operation);
        await db.SaveChangesAsync(ct);
        return Ok(new { operation.Id });
    }

    [HttpDelete("operations/{id:guid}")]
    public async Task<IActionResult> DeleteOperation(Guid id, CancellationToken ct)
    {
        if (Owner is not Guid userId) return Unauthorized();
        var rows = await db.FinancialOperations.Where(x => x.UserId == userId && x.Id == id)
            .ExecuteDeleteAsync(ct);
        return rows == 0 ? NotFound() : NoContent();
    }

    [HttpPost("goals")]
    [HttpPut("goals/{id:guid}")]
    public async Task<IActionResult> SaveGoal([FromRoute] Guid? id, [FromBody] GoalInput input,
        CancellationToken ct)
    {
        if (Owner is not Guid userId) return Unauthorized();
        if (!ValidMoney(input.Target) || input.Target == 0 || !ValidMoney(input.Saved) ||
            !ValidMoney(input.Contribution)) return BadRequest();
        var goal = id is null
            ? new FinancialGoal { UserId = userId, Title = input.Title, CreatedAt = DateTimeOffset.UtcNow }
            : await db.FinancialGoals.SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, ct);
        if (goal is null) return NotFound();
        goal.Title = input.Title.Trim();
        goal.Target = input.Target;
        goal.Saved = input.Saved;
        goal.Contribution = input.Contribution;
        if (id is null) db.FinancialGoals.Add(goal);
        await db.SaveChangesAsync(ct);
        return Ok(new { goal.Id });
    }

    [HttpDelete("goals/{id:guid}")]
    public async Task<IActionResult> DeleteGoal(Guid id, CancellationToken ct)
    {
        if (Owner is not Guid userId) return Unauthorized();
        var rows = await db.FinancialGoals.Where(x => x.UserId == userId && x.Id == id)
            .ExecuteDeleteAsync(ct);
        return rows == 0 ? NotFound() : NoContent();
    }
}
