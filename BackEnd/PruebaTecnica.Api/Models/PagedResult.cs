namespace PruebaTecnica.Api.Models;

/// <summary>
/// Resultado paginado genérico para listas de recursos.
/// </summary>
public sealed record PagedResult<T>
{
    public IReadOnlyList<T> Items { get; init; } = [];
    public int Page { get; init; }
    public int PageSize { get; init; }
    public int TotalCount { get; init; }
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling((double)TotalCount / PageSize) : 0;

    public static PagedResult<T> From(IEnumerable<T> source, int page, int pageSize)
    {
        var list = source.ToList();
        var paged = list.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return new PagedResult<T>
        {
            Items = paged,
            Page = page,
            PageSize = pageSize,
            TotalCount = list.Count
        };
    }
}
