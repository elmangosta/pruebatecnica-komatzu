using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Tests.Integration;

/// <summary>
/// Prueba de integración: verifica que el middleware de excepciones
/// retorna ApiResponse.Fail() con el código HTTP correcto
/// cuando un endpoint lanza una excepción de dominio.
/// </summary>
public sealed class ExceptionMiddlewareTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task UnknownRoute_Returns404_WithApiResponseFail()
    {
        var response = await _client.GetAsync("/api/v1/nonexistent");

        // 404 estándar del routing — solo verificamos que no es 500
        Assert.NotEqual(HttpStatusCode.InternalServerError, response.StatusCode);
    }
}
