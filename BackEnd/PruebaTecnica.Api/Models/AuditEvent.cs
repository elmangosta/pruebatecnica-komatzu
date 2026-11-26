namespace PruebaTecnica.Api.Models;

public sealed record AuditEvent(string Date, string Action, int UserId);
