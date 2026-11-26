using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Tests.Integration;

/// <summary>
/// Pruebas de integración de /api/users y /api/audit con un DATA_DIR temporal aislado,
/// sembrado con users.json en formato de arreglo plano (formato del contrato).
/// </summary>
public sealed class UserEndpointsTests : IDisposable
{
    private readonly string _tempDir;
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public UserEndpointsTests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), "PruebaTecnicaIT_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempDir);
        File.WriteAllText(Path.Combine(_tempDir, "users.json"),
            """[{ "id": 1, "name": "Ana García", "email": "ana@ejemplo.com", "role": "ADMIN", "active": true }]""");

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(b => b.UseSetting("DATA_DIR", _tempDir));
        _client = _factory.CreateClient();
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
        try { Directory.Delete(_tempDir, true); } catch { /* ignorar */ }
    }

    [Fact]
    public async Task GetUsers_ReadsSeedArrayFile()
    {
        var users = await _client.GetFromJsonAsync<List<User>>("/api/users");

        var user = Assert.Single(users!);
        Assert.Equal(1, user.Id);
        Assert.Equal("ADMIN", user.Role);
    }

    [Fact]
    public async Task GetUserById_Existing_Returns200()
    {
        var response = await _client.GetAsync("/api/users/1");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var user = await response.Content.ReadFromJsonAsync<User>();
        Assert.Equal(1, user!.Id);
        Assert.Equal("ana@ejemplo.com", user.Email);
    }

    [Fact]
    public async Task GetUserById_Unknown_Returns404()
    {
        var response = await _client.GetAsync("/api/users/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task FullCrudFlow_ReturnsExpectedStatusCodes_AndAudits()
    {
        var create = await _client.PostAsJsonAsync("/api/users",
            new UserRequest("Carlos López", "Carlos@Ejemplo.com", "user", true));
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<User>();
        Assert.Equal(2, created!.Id);
        Assert.Equal("carlos@ejemplo.com", created.Email);
        Assert.Equal("USER", created.Role);
        Assert.Equal("/api/users/2", create.Headers.Location!.ToString());

        var update = await _client.PutAsJsonAsync("/api/users/2",
            new UserRequest("Carlos L.", "carlos@ejemplo.com", "ADMIN", true));
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        Assert.Equal("ADMIN", (await update.Content.ReadFromJsonAsync<User>())!.Role);

        var delete = await _client.DeleteAsync("/api/users/2");
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var users = await _client.GetFromJsonAsync<List<User>>("/api/users");
        Assert.False(users!.Single(u => u.Id == 2).Active);

        // El archivo sigue siendo un arreglo plano válido
        var raw = await File.ReadAllTextAsync(Path.Combine(_tempDir, "users.json"));
        Assert.StartsWith("[", raw.TrimStart());

        var audit = await _client.GetFromJsonAsync<List<AuditEvent>>("/api/audit");
        Assert.Equal(["USER_DELETED", "USER_UPDATED", "USER_CREATED"], audit!.Select(a => a.Action));
        Assert.All(audit!, a => Assert.EndsWith("Z", a.Date));
    }

    [Fact]
    public async Task Post_InvalidData_Returns400()
    {
        var response = await _client.PostAsJsonAsync("/api/users",
            new UserRequest("Juan", "correo-invalido", "USER", true));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Post_MalformedJson_Returns400()
    {
        var response = await _client.PostAsync("/api/users",
            new StringContent("{bad json", System.Text.Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Post_DuplicateEmail_Returns409()
    {
        var response = await _client.PostAsJsonAsync("/api/users",
            new UserRequest("Otra Ana", "ANA@ejemplo.com", "USER", true));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task PutAndDelete_UnknownId_Return404()
    {
        var put = await _client.PutAsJsonAsync("/api/users/999",
            new UserRequest("Nadie Aquí", "nadie@ejemplo.com", "USER", true));
        var delete = await _client.DeleteAsync("/api/users/999");

        Assert.Equal(HttpStatusCode.NotFound, put.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, delete.StatusCode);
    }
    [Fact]
    public async Task Query_WithFiltersInBody_ReturnsMatchingUsers()
    {
        await _client.PostAsJsonAsync("/api/users", new UserRequest("Pedro Soto", "pedro@ejemplo.com", "USER", false));

        var response = await _client.SendAsync(QueryRequest(new UserQuery("ped", null, "USER", false)));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var users = await response.Content.ReadFromJsonAsync<List<User>>();
        Assert.Equal(2, Assert.Single(users!).Id);
    }

    [Fact]
    public async Task Query_WithoutBody_ReturnsAllUsers()
    {
        var response = await _client.SendAsync(new HttpRequestMessage(new HttpMethod("QUERY"), "/api/users"));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Single((await response.Content.ReadFromJsonAsync<List<User>>())!);
    }

    [Fact]
    public async Task Query_InvalidRole_Returns400()
    {
        var response = await _client.SendAsync(QueryRequest(new UserQuery(null, null, "OTRO", null)));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task GetUserAudit_ReturnsOnlyThatUserHistory()
    {
        await _client.PutAsJsonAsync("/api/users/1", new UserRequest("Ana G.", "ana@ejemplo.com", "ADMIN", true));
        await _client.PostAsJsonAsync("/api/users", new UserRequest("Pedro Soto", "pedro@ejemplo.com", "USER", true));

        var history = await _client.GetFromJsonAsync<List<AuditEvent>>("/api/users/1/audit");

        var only = Assert.Single(history!);
        Assert.Equal("USER_UPDATED", only.Action);
        Assert.Equal(1, only.UserId);
    }

    [Fact]
    public async Task GetUserAudit_UnknownUser_Returns404()
    {
        var response = await _client.GetAsync("/api/users/999/audit");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static HttpRequestMessage QueryRequest(UserQuery query) =>
        new(new HttpMethod("QUERY"), "/api/users") { Content = JsonContent.Create(query) };
}
