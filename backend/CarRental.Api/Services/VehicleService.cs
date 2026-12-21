using CarRental.Api.Contracts;
using CarRental.Api.Data;
using CarRental.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CarRental.Api.Services;

public sealed class VehicleService(CarRentalDbContext db) : IVehicleService
{
    public async Task<IReadOnlyList<VehicleResponse>> GetActiveVehiclesAsync(
        CancellationToken cancellationToken)
    {
        return await db.Vehicles
            .AsNoTracking()
            .Where(vehicle => vehicle.IsActive)
            .OrderBy(vehicle => vehicle.Name)
            .Select(vehicle => ToResponse(vehicle))
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<VehicleResponse>> GetAvailableVehiclesAsync(
        DateOnly pickupDate,
        DateOnly returnDate,
        CancellationToken cancellationToken)
    {
        return await db.Vehicles
            .AsNoTracking()
            .Where(vehicle =>
                vehicle.IsActive &&
                !db.Reservations.Any(reservation =>
                    reservation.VehicleId == vehicle.Id &&
                    reservation.Status == ReservationStatus.Confirmed &&
                    reservation.PickupDate < returnDate &&
                    reservation.ReturnDate > pickupDate))
            .OrderBy(vehicle => vehicle.Name)
            .Select(vehicle => ToResponse(vehicle))
            .ToListAsync(cancellationToken);
    }

    private static VehicleResponse ToResponse(Vehicle vehicle) =>
        new(
            vehicle.Id,
            vehicle.Name,
            vehicle.Category,
            vehicle.Transmission,
            vehicle.FuelType,
            vehicle.Seats,
            vehicle.DailyRate,
            vehicle.Currency,
            vehicle.ImageUrl);
}
