using Scalar.AspNetCore;
using PruebaTecnica.Api.Endpoints;
using PruebaTecnica.Api.Middleware;
using PruebaTecnica.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ─── Servicios ───────────────────────────────────────────────────────────────
builder.Services.AddOpenApi();

// Registro de persistencia y servicios de dominio
builder.Services.AddSingleton<IJsonRepository, JsonRepository>();
builder.Services.AddScoped<IAuditService, AuditService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddSingleton<IHealthService, HealthService>();

// CORS para integración con Frontend Angular
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// JSON: camelCase por convención
builder.Services.ConfigureHttpJsonOptions(opts =>
{
    opts.SerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    opts.SerializerOptions.WriteIndented = false;
});

// ─── App ─────────────────────────────────────────────────────────────────────
var app = builder.Build();

// Middleware centralizado de excepciones (debe ir primero)
app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors();

// OpenAPI y Scalar UI disponibles
app.MapOpenApi();
app.MapScalarApiReference("/scalar/v1");

// ─── Endpoints ───────────────────────────────────────────────────────────────
app.MapHealthEndpoints();
app.MapUserEndpoints();
app.MapAuditEndpoints();

// Ruta base redirige a Scalar UI
app.MapGet("/", () => Results.Redirect("/scalar/v1"))
   .ExcludeFromDescription();

app.Run();

// Necesario para WebApplicationFactory en pruebas de integración
public partial class Program;
