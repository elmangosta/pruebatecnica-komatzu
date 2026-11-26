using Microsoft.AspNetCore.Mvc;
using PruebaTecnica.Api.Models;
using PruebaTecnica.Api.Services;

namespace PruebaTecnica.Api.Endpoints;

public static class UserEndpoints
{
    public static IEndpointRouteBuilder MapUserEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/users")
                       .WithTags("Users");

        group.MapGet("/", async (IUserService userService) =>
        {
            var users = await userService.GetAllUsersAsync();
            return Results.Ok(users);
        })
        .WithName("GetUsers")
        .WithSummary("Lista todos los usuarios ordenados por ID ascendente")
        .Produces<IReadOnlyList<User>>(StatusCodes.Status200OK);

        // QUERY: búsqueda segura e idempotente como GET, pero con los filtros en el body.
        group.MapMethods("/", ["QUERY"], async ([FromBody] UserQuery? query, IUserService userService) =>
        {
            var users = await userService.QueryUsersAsync(query);
            return Results.Ok(users);
        })
        .WithName("QueryUsers")
        .WithSummary("Busca usuarios por nombre, correo, rol y estado (filtros en el body)")
        .Accepts<UserQuery>("application/json")
        .Produces<IReadOnlyList<User>>(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        group.MapGet("/{id:int}/audit", async (int id, IUserService userService) =>
        {
            var events = await userService.GetUserAuditAsync(id);
            return Results.Ok(events);
        })
        .WithName("GetUserAudit")
        .WithSummary("Historial de auditoría de un usuario, desde el más reciente")
        .Produces<IReadOnlyList<AuditEvent>>(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status404NotFound);

        group.MapGet("/{id:int}", async (int id, IUserService userService) =>
        {
            var user = await userService.GetUserByIdAsync(id);
            return Results.Ok(user);
        })
        .WithName("GetUserById")
        .WithSummary("Obtiene un usuario por su ID")
        .Produces<User>(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status404NotFound);

        group.MapPost("/", async (UserRequest request, IUserService userService) =>
        {
            var created = await userService.CreateUserAsync(request);
            return Results.Created($"/api/users/{created.Id}", created);
        })
        .WithName("CreateUser")
        .WithSummary("Crea un nuevo usuario")
        .Produces<User>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest)
        .Produces(StatusCodes.Status409Conflict);

        group.MapPut("/{id:int}", async (int id, UserRequest request, IUserService userService) =>
        {
            var updated = await userService.UpdateUserAsync(id, request);
            return Results.Ok(updated);
        })
        .WithName("UpdateUser")
        .WithSummary("Actualiza los datos de un usuario o lo reactiva")
        .Produces<User>(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest)
        .Produces(StatusCodes.Status404NotFound)
        .Produces(StatusCodes.Status409Conflict);

        group.MapDelete("/{id:int}", async (int id, IUserService userService) =>
        {
            await userService.DeleteUserAsync(id);
            return Results.NoContent();
        })
        .WithName("DeleteUser")
        .WithSummary("Eliminación lógica de un usuario (active=false)")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status404NotFound);

        return app;
    }
}
