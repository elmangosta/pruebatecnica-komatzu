using System.Text.Json;
using PruebaTecnica.Api.Exceptions;
using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Api.Middleware;

/// <summary>
/// Intercepta todas las excepciones de dominio no controladas y las traduce
/// al código HTTP correspondiente. Ningún endpoint necesita conocer códigos de error.
/// </summary>
public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, message) = exception switch
        {
            EntityNotFoundException e => (StatusCodes.Status404NotFound, e.Message),
            ConflictException e       => (StatusCodes.Status409Conflict, e.Message),
            Exceptions.ValidationException e => (StatusCodes.Status400BadRequest, e.Message),
            BadHttpRequestException          => (StatusCodes.Status400BadRequest, "El cuerpo de la solicitud no es válido."),
            _                         => (StatusCodes.Status500InternalServerError, "Ocurrió un error inesperado.")
        };

        if (statusCode == StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "Error no controlado: {Message}", exception.Message);
        else
            logger.LogWarning("Error de dominio [{Status}]: {Message}", statusCode, message);

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";

        var response = new { message };
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
    }
}
