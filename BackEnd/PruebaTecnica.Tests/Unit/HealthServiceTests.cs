using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Tests.Unit;

/// <summary>
/// Pruebas unitarias para HealthService.
/// </summary>
public sealed class HealthServiceTests
{
    private readonly IHealthService _service = new HealthService();

    [Fact]
    public void GetStatus_ReturnsHealthy()
    {
        var status = _service.GetStatus();

        Assert.Equal("Healthy", status.Status);
    }

    [Fact]
    public void GetStatus_ReturnsVersionNotEmpty()
    {
        var status = _service.GetStatus();

        Assert.False(string.IsNullOrWhiteSpace(status.Version));
    }

    [Fact]
    public void GetStatus_ReturnsRecentTimestamp()
    {
        var before = DateTime.UtcNow.AddSeconds(-1);
        var status = _service.GetStatus();
        var after = DateTime.UtcNow.AddSeconds(1);

        Assert.InRange(status.Timestamp, before, after);
    }
}
