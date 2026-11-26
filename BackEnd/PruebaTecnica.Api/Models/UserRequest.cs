namespace PruebaTecnica.Api.Models;

public sealed record UserRequest(string? Name, string? Email, string? Role, bool? Active);
