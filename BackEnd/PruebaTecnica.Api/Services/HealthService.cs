namespace PruebaTecnica.Api.Services;

/// <summary>
/// Servicio de salud de la aplicación.
/// Lanza excepciones de dominio ante errores; nunca devuelve null.
/// </summary>
public sealed class HealthService : IHealthService
{
    private const string AppVersion = "1.0.0";

    public HealthStatus GetStatus() =>
        new("Healthy", AppVersion, DateTime.UtcNow);
}
