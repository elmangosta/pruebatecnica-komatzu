using System.Text.Json;
using PruebaTecnica.Api.Models;

namespace PruebaTecnica.Api.Services;

public interface IJsonRepository
{
    Task<UsersStore> GetUsersStoreAsync();
    Task SaveUsersStoreAsync(UsersStore store);
    Task<List<AuditEvent>> GetAuditEventsAsync();
    Task AddAuditEventAsync(AuditEvent auditEvent);
}

public sealed class JsonRepository : IJsonRepository
{
    private readonly string _dataDir;
    private readonly string _usersFilePath;
    private readonly string _auditFilePath;
    private readonly SemaphoreSlim _lock = new(1, 1);

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true,
        // Guarda tildes y ñ legibles en el archivo (sin escapes \uXXXX)
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    public JsonRepository(IConfiguration configuration)
    {
        _dataDir = Environment.GetEnvironmentVariable("DATA_DIR")
                   ?? configuration["DATA_DIR"]
                   ?? Path.Combine(AppContext.BaseDirectory, "data");

        if (!Directory.Exists(_dataDir))
        {
            Directory.CreateDirectory(_dataDir);
        }

        _usersFilePath = Path.Combine(_dataDir, "users.json");
        _auditFilePath = Path.Combine(_dataDir, "audit.json");

        EnsureFilesExist();
    }

    // Constructor para pruebas unitarias con ruta personalizada
    public JsonRepository(string dataDir)
    {
        _dataDir = dataDir;
        if (!Directory.Exists(_dataDir))
        {
            Directory.CreateDirectory(_dataDir);
        }

        _usersFilePath = Path.Combine(_dataDir, "users.json");
        _auditFilePath = Path.Combine(_dataDir, "audit.json");

        EnsureFilesExist();
    }

    private void EnsureFilesExist()
    {
        if (!File.Exists(_usersFilePath))
        {
            var json = JsonSerializer.Serialize(new List<User>(), JsonOptions);
            File.WriteAllText(_usersFilePath, json);
        }

        if (!File.Exists(_auditFilePath))
        {
            var initialAudit = new List<AuditEvent>();
            var json = JsonSerializer.Serialize(initialAudit, JsonOptions);
            File.WriteAllText(_auditFilePath, json);
        }
    }

    public async Task<UsersStore> GetUsersStoreAsync()
    {
        await _lock.WaitAsync();
        try
        {
            if (!File.Exists(_usersFilePath))
            {
                return new UsersStore(1, new List<User>());
            }

            // users.json es un arreglo plano de usuarios (formato del contrato).
            // NextId = max(id) + 1: como el borrado es lógico, nunca se reutilizan IDs.
            var json = await File.ReadAllTextAsync(_usersFilePath);
            var users = JsonSerializer.Deserialize<List<User>>(json, JsonOptions) ?? new List<User>();
            var nextId = users.Count == 0 ? 1 : users.Max(u => u.Id) + 1;
            return new UsersStore(nextId, users);
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task SaveUsersStoreAsync(UsersStore store)
    {
        await _lock.WaitAsync();
        try
        {
            await AtomicWriteAsync(_usersFilePath, store.Users.OrderBy(u => u.Id).ToList());
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<List<AuditEvent>> GetAuditEventsAsync()
    {
        await _lock.WaitAsync();
        try
        {
            if (!File.Exists(_auditFilePath))
            {
                return new List<AuditEvent>();
            }

            var json = await File.ReadAllTextAsync(_auditFilePath);
            var events = JsonSerializer.Deserialize<List<AuditEvent>>(json, JsonOptions);
            return events ?? new List<AuditEvent>();
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task AddAuditEventAsync(AuditEvent auditEvent)
    {
        await _lock.WaitAsync();
        try
        {
            List<AuditEvent> events;
            if (File.Exists(_auditFilePath))
            {
                var json = await File.ReadAllTextAsync(_auditFilePath);
                events = JsonSerializer.Deserialize<List<AuditEvent>>(json, JsonOptions) ?? new List<AuditEvent>();
            }
            else
            {
                events = new List<AuditEvent>();
            }

            events.Add(auditEvent);
            await AtomicWriteAsync(_auditFilePath, events);
        }
        finally
        {
            _lock.Release();
        }
    }

    private static async Task AtomicWriteAsync<T>(string destinationPath, T data)
    {
        var tempFilePath = destinationPath + ".tmp";
        var json = JsonSerializer.Serialize(data, JsonOptions);
        await File.WriteAllTextAsync(tempFilePath, json);

        if (File.Exists(destinationPath))
        {
            File.Replace(tempFilePath, destinationPath, null);
        }
        else
        {
            File.Move(tempFilePath, destinationPath);
        }
    }
}
