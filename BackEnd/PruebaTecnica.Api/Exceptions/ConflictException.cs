namespace PruebaTecnica.Api.Exceptions;

/// <summary>
/// Se lanza cuando una operación viola una restricción de unicidad o estado del dominio.
/// </summary>
public sealed class ConflictException(string message) : Exception(message);
