namespace CarRental.Api.Contracts;

/// <summary>Describes a vehicle available in the sample rental catalog.</summary>
public sealed record VehicleResponse(
    Guid Id,
    string Name,
    string Category,
    string Transmission,
    string FuelType,
    int Seats,
    decimal DailyRate,
    string Currency,
    string ImageUrl);
