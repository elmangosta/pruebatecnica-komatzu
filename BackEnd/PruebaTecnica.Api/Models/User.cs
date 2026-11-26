namespace PruebaTecnica.Api.Models;

public sealed record User(int Id, string Name, string Email, string Role, bool Active);
