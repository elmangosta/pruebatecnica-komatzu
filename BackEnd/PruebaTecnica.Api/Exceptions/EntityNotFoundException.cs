namespace PruebaTecnica.Api.Exceptions;

/// <summary>
/// Se lanza cuando una entidad de dominio no puede encontrarse por su identificador.
/// </summary>
public sealed class EntityNotFoundException(string entityName, object id)
    : Exception($"No se encontró '{entityName}' con identificador '{id}'.")
{
    public string EntityName { get; } = entityName;
    public object Id { get; } = id;
}
