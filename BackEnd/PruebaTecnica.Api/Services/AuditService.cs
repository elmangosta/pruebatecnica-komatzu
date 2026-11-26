using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Api.Services;

public interface IAuditService
{
    Task<IReadOnlyList<AuditEvent>> GetAuditEventsAsync();
    Task<IReadOnlyList<AuditEvent>> GetAuditEventsByUserAsync(int userId);
    Task RecordEventAsync(string action, int userId);
}

public sealed class AuditService(IJsonRepository repository) : IAuditService
{
    public async Task<IReadOnlyList<AuditEvent>> GetAuditEventsAsync()
    {
        var events = await repository.GetAuditEventsAsync();
        return events
            .OrderByDescending(e => e.Date)
            .ToList();
    }

    public async Task<IReadOnlyList<AuditEvent>> GetAuditEventsByUserAsync(int userId)
    {
        var events = await repository.GetAuditEventsAsync();
        return events
            .Where(e => e.UserId == userId)
            .OrderByDescending(e => e.Date)
            .ToList();
    }

    public async Task RecordEventAsync(string action, int userId)
    {
        var dateUtc = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.ffffffZ");
        var auditEvent = new AuditEvent(dateUtc, action, userId);
        await repository.AddAuditEventAsync(auditEvent);
    }
}
