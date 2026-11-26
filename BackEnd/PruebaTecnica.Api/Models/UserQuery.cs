namespace PruebaTecnica.Api.Models;

/// <summary>
/// Filtros de búsqueda de usuarios enviados en el cuerpo de una petición QUERY.
/// Todos los campos son opcionales; un campo nulo o vacío no filtra.
/// </summary>
public sealed record UserQuery(string? Name, string? Email, string? Role, bool? Active);
