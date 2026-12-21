using CarRental.Api.Data;
using CarRental.Api.Endpoints;
using CarRental.Api.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("CarRental")
    ?? throw new InvalidOperationException(
        "Connection string 'CarRental' is missing. Configure it with .NET user-secrets.");

builder.Services.AddDbContext<CarRentalDbContext>(options =>
    options.UseNpgsql(connectionString));
builder.Services.AddScoped<IVehicleService, VehicleService>();
builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    await using var scope = app.Services.CreateAsyncScope();
    var db = scope.ServiceProvider.GetRequiredService<CarRentalDbContext>();
    await db.Database.MigrateAsync();
    await DemoDataSeeder.SeedDevelopmentDataAsync(db, CancellationToken.None);
}

app.MapGet("/api/health", async (
    CarRentalDbContext db,
    CancellationToken cancellationToken) =>
{
    var databaseConnected = await db.Database.CanConnectAsync(cancellationToken);

    return Results.Json(new
    {
        status = databaseConnected ? "ok" : "unavailable",
        database = databaseConnected ? "connected" : "unavailable",
        service = "CarRental.Api",
    }, statusCode: databaseConnected
        ? StatusCodes.Status200OK
        : StatusCodes.Status503ServiceUnavailable);
})
.WithName("GetHealth");

app.MapVehicles();

app.Run();
