using PruebaTecnica.Api.Models;
using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Api.Endpoints;

public static class AuditEndpoints
{
    public static IEndpointRouteBuilder MapAuditEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/audit", async (IAuditService auditService) =>
        {
            var auditEvents = await auditService.GetAuditEventsAsync();
            return Results.Ok(auditEvents);
        })
        .WithName("GetAudit")
        .WithSummary("Consulta el registro de auditoría ordenado desde el más reciente")
        .WithTags("Audit")
        .Produces<IReadOnlyList<AuditEvent>>(StatusCodes.Status200OK);

        return app;
    }
}
