using System.Text.RegularExpressions;
using PruebaTecnica.Api.Exceptions;
using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Api.Services;

public interface IUserService
{
    Task<IReadOnlyList<User>> GetAllUsersAsync();
    Task<IReadOnlyList<User>> QueryUsersAsync(UserQuery? query);
    Task<IReadOnlyList<AuditEvent>> GetUserAuditAsync(int id);
    Task<User> GetUserByIdAsync(int id);
    Task<User> CreateUserAsync(UserRequest request);
    Task<User> UpdateUserAsync(int id, UserRequest request);
    Task DeleteUserAsync(int id);
}

public sealed class UserService(IJsonRepository repository, IAuditService auditService) : IUserService
{
    private static readonly Regex EmailRegex = new(
        @"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        RegexOptions.Compiled | RegexOptions.IgnoreCase);

    public async Task<IReadOnlyList<User>> GetAllUsersAsync()
    {
        var store = await repository.GetUsersStoreAsync();
        return store.Users.OrderBy(u => u.Id).ToList();
    }

    public async Task<IReadOnlyList<User>> QueryUsersAsync(UserQuery? query)
    {
        var name = query?.Name?.Trim();
        var email = query?.Email?.Trim();
        var role = query?.Role?.Trim().ToUpperInvariant();

        if (!string.IsNullOrEmpty(role) && role is not "ADMIN" and not "USER")
        {
            throw new ValidationException("El rol debe ser ADMIN o USER.");
        }

        var store = await repository.GetUsersStoreAsync();

        return store.Users
            .Where(u => string.IsNullOrEmpty(name) || u.Name.Contains(name, StringComparison.OrdinalIgnoreCase))
            .Where(u => string.IsNullOrEmpty(email) || u.Email.Contains(email, StringComparison.OrdinalIgnoreCase))
            .Where(u => string.IsNullOrEmpty(role) || u.Role == role)
            .Where(u => query?.Active is null || u.Active == query.Active)
            .OrderBy(u => u.Id)
            .ToList();
    }

    public async Task<IReadOnlyList<AuditEvent>> GetUserAuditAsync(int id)
    {
        // Valida que el usuario exista (lanza EntityNotFoundException → 404)
        await GetUserByIdAsync(id);
        return await auditService.GetAuditEventsByUserAsync(id);
    }

    public async Task<User> GetUserByIdAsync(int id)
    {
        var store = await repository.GetUsersStoreAsync();
        return store.Users.FirstOrDefault(u => u.Id == id)
            ?? throw new EntityNotFoundException("User", id);
    }

    public async Task<User> CreateUserAsync(UserRequest request)
    {
        ValidateRequest(request);

        var normalizedEmail = request.Email!.Trim().ToLowerInvariant();
        var normalizedRole = request.Role!.Trim().ToUpperInvariant();
        var trimmedName = request.Name!.Trim();

        var store = await repository.GetUsersStoreAsync();

        if (store.Users.Any(u => string.Equals(u.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase)))
        {
            throw new ConflictException("El correo electrónico ya está registrado.");
        }

        var newId = store.NextId;
        var newUser = new User(newId, trimmedName, normalizedEmail, normalizedRole, request.Active!.Value);

        var updatedUsers = new List<User>(store.Users) { newUser };
        var updatedStore = new UsersStore(newId + 1, updatedUsers);

        await repository.SaveUsersStoreAsync(updatedStore);
        await auditService.RecordEventAsync("USER_CREATED", newId);

        return newUser;
    }

    public async Task<User> UpdateUserAsync(int id, UserRequest request)
    {
        ValidateRequest(request);

        var normalizedEmail = request.Email!.Trim().ToLowerInvariant();
        var normalizedRole = request.Role!.Trim().ToUpperInvariant();
        var trimmedName = request.Name!.Trim();

        var store = await repository.GetUsersStoreAsync();

        var existingUserIndex = store.Users.FindIndex(u => u.Id == id);
        if (existingUserIndex == -1)
        {
            throw new EntityNotFoundException("User", id);
        }

        var isEmailTakenByOther = store.Users.Any(u =>
            u.Id != id &&
            string.Equals(u.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase));

        if (isEmailTakenByOther)
        {
            throw new ConflictException("El correo electrónico ya está registrado por otro usuario.");
        }

        var updatedUser = new User(id, trimmedName, normalizedEmail, normalizedRole, request.Active!.Value);
        var updatedUsers = new List<User>(store.Users);
        updatedUsers[existingUserIndex] = updatedUser;

        var updatedStore = new UsersStore(store.NextId, updatedUsers);

        await repository.SaveUsersStoreAsync(updatedStore);
        // Pasar de inactivo a activo es una reactivación, no una edición común
        var isReactivation = !store.Users[existingUserIndex].Active && updatedUser.Active;
        await auditService.RecordEventAsync(isReactivation ? "USER_REACTIVATED" : "USER_UPDATED", id);

        return updatedUser;
    }

    public async Task DeleteUserAsync(int id)
    {
        var store = await repository.GetUsersStoreAsync();

        var existingUser = store.Users.FirstOrDefault(u => u.Id == id);
        if (existingUser is null)
        {
            throw new EntityNotFoundException("User", id);
        }

        // Si ya está inactivo, responde 204 sin duplicar auditoría
        if (!existingUser.Active)
        {
            return;
        }

        var updatedUsers = store.Users.Select(u =>
            u.Id == id ? u with { Active = false } : u
        ).ToList();

        var updatedStore = new UsersStore(store.NextId, updatedUsers);

        await repository.SaveUsersStoreAsync(updatedStore);
        await auditService.RecordEventAsync("USER_DELETED", id);
    }

    private static void ValidateRequest(UserRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            throw new ValidationException("El nombre es obligatorio.");
        }

        var trimmedName = request.Name.Trim();
        if (trimmedName.Length < 2 || trimmedName.Length > 80)
        {
            throw new ValidationException("El nombre debe tener entre 2 y 80 caracteres.");
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            throw new ValidationException("El correo electrónico es obligatorio.");
        }

        if (!EmailRegex.IsMatch(request.Email.Trim()))
        {
            throw new ValidationException("El formato del correo electrónico no es válido.");
        }

        if (string.IsNullOrWhiteSpace(request.Role))
        {
            throw new ValidationException("El rol es obligatorio.");
        }

        var roleUpper = request.Role.Trim().ToUpperInvariant();
        if (roleUpper is not "ADMIN" and not "USER")
        {
            throw new ValidationException("El rol debe ser ADMIN o USER.");
        }

        if (!request.Active.HasValue)
        {
            throw new ValidationException("El estado active es obligatorio.");
        }
    }
}
