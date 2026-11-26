namespace PruebaTecnica.Api.Services;

public interface IHealthService
{
    HealthStatus GetStatus();
}

public sealed record HealthStatus(string Status, string Version, DateTime Timestamp);
