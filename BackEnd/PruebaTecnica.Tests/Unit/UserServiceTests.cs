using PruebaTecnica.Api.Exceptions;
using PruebaTecnica.Api.Models;
using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Tests.Unit;

public sealed class UserServiceTests : IDisposable
{
    private readonly string _tempDir;
    private readonly JsonRepository _repository;
    private readonly AuditService _auditService;
    private readonly UserService _userService;

    public UserServiceTests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), "PruebaTecnicaTests_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempDir);

        _repository = new JsonRepository(_tempDir);
        _auditService = new AuditService(_repository);
        _userService = new UserService(_repository, _auditService);
    }

    public void Dispose()
    {
        try
        {
            if (Directory.Exists(_tempDir))
            {
                Directory.Delete(_tempDir, true);
            }
        }
        catch
        {
            // Ignore cleanup errors
        }
    }

    [Fact]
    public async Task CreateUser_ValidData_AssignsIdAndPersists()
    {
        // Arrange
        var request = new UserRequest("Carlos Perez", "carlos@example.com", "ADMIN", true);

        // Act
        var created = await _userService.CreateUserAsync(request);

        // Assert
        Assert.NotNull(created);
        Assert.Equal(1, created.Id);
        Assert.Equal("Carlos Perez", created.Name);
        Assert.Equal("carlos@example.com", created.Email);
        Assert.Equal("ADMIN", created.Role);
        Assert.True(created.Active);

        // Validar persistencia en repositorio
        var allUsers = await _userService.GetAllUsersAsync();
        Assert.Single(allUsers);
        Assert.Equal(created.Id, allUsers[0].Id);

        // Validar auditoría
        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Single(audit);
        Assert.Equal("USER_CREATED", audit[0].Action);
        Assert.Equal(created.Id, audit[0].UserId);
        Assert.EndsWith("Z", audit[0].Date);
    }

    [Fact]
    public async Task CreateUser_DuplicateEmail_ThrowsConflict_WithoutModificationOrAudit()
    {
        // Arrange
        var request1 = new UserRequest("Usuario 1", "test@example.com", "USER", true);
        await _userService.CreateUserAsync(request1);

        var requestDuplicate = new UserRequest("Usuario 2", "TEST@example.com", "ADMIN", true);

        // Act & Assert
        await Assert.ThrowsAsync<ConflictException>(() => _userService.CreateUserAsync(requestDuplicate));

        // Validar que solo existe un usuario
        var allUsers = await _userService.GetAllUsersAsync();
        Assert.Single(allUsers);
        Assert.Equal("Usuario 1", allUsers[0].Name);

        // Validar que solo existe la auditoría del primer usuario
        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Single(audit);
        Assert.Equal("USER_CREATED", audit[0].Action);
        Assert.Equal(1, audit[0].UserId);
    }

    [Fact]
    public async Task DeleteUser_ActiveUser_PerformsSoftDelete()
    {
        // Arrange
        var created = await _userService.CreateUserAsync(new UserRequest("Ana Gomez", "ana@example.com", "USER", true));

        // Act
        await _userService.DeleteUserAsync(created.Id);

        // Assert
        var users = await _userService.GetAllUsersAsync();
        var deletedUser = Assert.Single(users);
        Assert.False(deletedUser.Active);

        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Equal(2, audit.Count);
        Assert.Equal("USER_DELETED", audit[0].Action);
        Assert.Equal("USER_CREATED", audit[1].Action);
    }

    [Fact]
    public async Task DeleteUser_AlreadyInactive_DoesNotDuplicateAudit()
    {
        // Arrange
        var created = await _userService.CreateUserAsync(new UserRequest("Pedro Diaz", "pedro@example.com", "USER", true));
        await _userService.DeleteUserAsync(created.Id);

        // Act - Eliminar nuevamente un usuario ya inactivo
        await _userService.DeleteUserAsync(created.Id);

        // Assert
        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Equal(2, audit.Count); // Solamente USER_DELETED y USER_CREATED
    }

    [Fact]
    public async Task UpdateUser_Reactivation_SetsActiveTrueAndAuditsReactivation()
    {
        // Arrange
        var created = await _userService.CreateUserAsync(new UserRequest("Lucia Ramos", "lucia@example.com", "USER", true));
        await _userService.DeleteUserAsync(created.Id);

        // Act - Reactivación mediante PUT
        var updateRequest = new UserRequest("Lucia Ramos", "lucia@example.com", "ADMIN", true);
        var updated = await _userService.UpdateUserAsync(created.Id, updateRequest);

        // Assert
        Assert.True(updated.Active);
        Assert.Equal("ADMIN", updated.Role);

        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Equal(3, audit.Count);
        Assert.Equal("USER_REACTIVATED", audit[0].Action);
        Assert.Equal("USER_DELETED", audit[1].Action);
        Assert.Equal("USER_CREATED", audit[2].Action);
    }

    [Fact]
    public async Task GetUserById_Existing_ReturnsUser()
    {
        var created = await _userService.CreateUserAsync(
            new UserRequest("Laura Díaz", "laura@example.com", "USER", true));

        var found = await _userService.GetUserByIdAsync(created.Id);

        Assert.Equal(created, found);
    }

    [Fact]
    public async Task GetUserById_Unknown_ThrowsEntityNotFound()
    {
        await Assert.ThrowsAsync<EntityNotFoundException>(() => _userService.GetUserByIdAsync(999));
    }
    [Fact]
    public async Task QueryUsers_CombinesFilters_CaseInsensitive()
    {
        await _userService.CreateUserAsync(new UserRequest("Ana García", "ana@ejemplo.com", "ADMIN", true));
        await _userService.CreateUserAsync(new UserRequest("Anabel Ruiz", "anabel@otro.com", "USER", true));
        await _userService.CreateUserAsync(new UserRequest("Pedro Soto", "pedro@ejemplo.com", "ADMIN", false));

        var byName = await _userService.QueryUsersAsync(new UserQuery("ANA", null, null, null));
        Assert.Equal([1, 2], byName.Select(u => u.Id));

        var byEmailAndRole = await _userService.QueryUsersAsync(new UserQuery(null, "EJEMPLO", "admin", null));
        Assert.Equal([1, 3], byEmailAndRole.Select(u => u.Id));

        var inactive = await _userService.QueryUsersAsync(new UserQuery(" ", "", "", false));
        Assert.Equal(3, Assert.Single(inactive).Id);
    }

    [Fact]
    public async Task QueryUsers_NullQuery_ReturnsAll()
    {
        await _userService.CreateUserAsync(new UserRequest("Ana García", "ana@ejemplo.com", "ADMIN", true));
        await _userService.CreateUserAsync(new UserRequest("Pedro Soto", "pedro@ejemplo.com", "USER", false));

        var all = await _userService.QueryUsersAsync(null);

        Assert.Equal(2, all.Count);
    }

    [Fact]
    public async Task QueryUsers_InvalidRole_ThrowsValidation()
    {
        await Assert.ThrowsAsync<ValidationException>(() =>
            _userService.QueryUsersAsync(new UserQuery(null, null, "OTRO", null)));
    }

    [Fact]
    public async Task GetUserAudit_ReturnsOnlyUserEvents_MostRecentFirst()
    {
        var ana = await _userService.CreateUserAsync(new UserRequest("Ana García", "ana@ejemplo.com", "ADMIN", true));
        await _userService.CreateUserAsync(new UserRequest("Pedro Soto", "pedro@ejemplo.com", "USER", true));
        await _userService.UpdateUserAsync(ana.Id, new UserRequest("Ana G.", "ana@ejemplo.com", "ADMIN", true));
        await _userService.DeleteUserAsync(ana.Id);

        var history = await _userService.GetUserAuditAsync(ana.Id);

        Assert.All(history, e => Assert.Equal(ana.Id, e.UserId));
        Assert.Equal(["USER_DELETED", "USER_UPDATED", "USER_CREATED"], history.Select(e => e.Action));
    }

    [Fact]
    public async Task GetUserAudit_UnknownUser_ThrowsEntityNotFound()
    {
        await Assert.ThrowsAsync<EntityNotFoundException>(() => _userService.GetUserAuditAsync(999));
    }
    [Fact]
    public async Task UpdateUser_ActiveUser_AuditsUpdateNotReactivation()
    {
        var created = await _userService.CreateUserAsync(new UserRequest("Lucia Ramos", "lucia@example.com", "USER", true));

        await _userService.UpdateUserAsync(created.Id, new UserRequest("Lucia R.", "lucia@example.com", "USER", true));

        var audit = await _auditService.GetAuditEventsAsync();
        Assert.Equal("USER_UPDATED", audit[0].Action);
    }
}
