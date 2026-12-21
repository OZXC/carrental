using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace CarRental.Api.Data;

public sealed class CarRentalDbContextFactory : IDesignTimeDbContextFactory<CarRentalDbContext>
{
    public CarRentalDbContext CreateDbContext(string[] args)
    {
        var environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
            ?? "Development";
        var configuration = new ConfigurationBuilder()
            .SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile($"appsettings.{environment}.json", optional: true)
            .AddUserSecrets<CarRentalDbContextFactory>(optional: true)
            .AddEnvironmentVariables()
            .AddCommandLine(args)
            .Build();

        var connectionString = configuration.GetConnectionString("CarRental")
            ?? throw new InvalidOperationException(
                "Connection string 'CarRental' is missing. Configure it with .NET user-secrets.");

        var options = new DbContextOptionsBuilder<CarRentalDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new CarRentalDbContext(options);
    }
}
