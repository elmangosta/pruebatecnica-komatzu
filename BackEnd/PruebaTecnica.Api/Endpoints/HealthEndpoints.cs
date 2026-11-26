using PruebaTecnica.Api.Models;
using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Api.Endpoints;

/// <summary>
/// Endpoints de salud. Solo camino feliz: delegan a IHealthService.
/// Los errores son manejados por ExceptionHandlingMiddleware.
/// </summary>
public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/health", (IHealthService service) =>
        {
            var status = service.GetStatus();
            return Results.Ok(ApiResponse<HealthStatus>.Ok(status));
        })
        .WithName("GetHealth")
        .WithSummary("Verifica el estado de salud de la API")
        .WithTags("Health")
        .Produces<ApiResponse<HealthStatus>>();

        return app;
    }
}
