using CarRental.Api.Contracts;

namespace CarRental.Api.Services;

public interface IVehicleService
{
    Task<IReadOnlyList<VehicleResponse>> GetActiveVehiclesAsync(
        CancellationToken cancellationToken);

    Task<IReadOnlyList<VehicleResponse>> GetAvailableVehiclesAsync(
        DateOnly pickupDate,
        DateOnly returnDate,
        CancellationToken cancellationToken);
}
