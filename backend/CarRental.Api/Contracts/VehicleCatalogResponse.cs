namespace CarRental.Api.Contracts;

/// <summary>Contains the vehicles matching a catalog or availability search.</summary>
public sealed record VehicleCatalogResponse(
    IReadOnlyList<VehicleResponse> Vehicles,
    bool IsSampleData);
