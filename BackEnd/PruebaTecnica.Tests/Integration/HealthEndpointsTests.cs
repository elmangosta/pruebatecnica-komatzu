using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using PruebaTecnica.Api.Models;
using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Tests.Integration;

/// <summary>
/// Pruebas de integración para el endpoint GET /health.
/// Usa WebApplicationFactory para levantar la API en memoria.
/// </summary>
public sealed class HealthEndpointsTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task GetHealth_ReturnsOk()
    {
        var response = await _client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetHealth_ReturnsSuccessApiResponse()
    {
        var response = await _client.GetFromJsonAsync<ApiResponse<HealthStatus>>("/health");

        Assert.NotNull(response);
        Assert.True(response.Success);
        Assert.NotNull(response.Data);
        Assert.Equal("Healthy", response.Data.Status);
    }
}
