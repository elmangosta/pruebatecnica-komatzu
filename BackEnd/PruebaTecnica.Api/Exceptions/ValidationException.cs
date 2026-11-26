namespace PruebaTecnica.Api.Exceptions;

/// <summary>
/// Se lanza cuando los datos de entrada no satisfacen las reglas de negocio.
/// </summary>
public sealed class ValidationException(string message) : Exception(message);
