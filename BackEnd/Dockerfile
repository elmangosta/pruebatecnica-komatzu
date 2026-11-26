# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["PruebaTecnica.slnx", "./"]
COPY ["PruebaTecnica.Api/PruebaTecnica.Api.csproj", "PruebaTecnica.Api/"]
COPY ["PruebaTecnica.Tests/PruebaTecnica.Tests.csproj", "PruebaTecnica.Tests/"]

RUN dotnet restore "PruebaTecnica.Api/PruebaTecnica.Api.csproj"

COPY . .
WORKDIR "/src/PruebaTecnica.Api"
RUN dotnet publish "PruebaTecnica.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
ENV DATA_DIR=/data

EXPOSE 8080

COPY --from=build /app/publish .

VOLUME ["/data"]

ENTRYPOINT ["dotnet", "PruebaTecnica.Api.dll"]
