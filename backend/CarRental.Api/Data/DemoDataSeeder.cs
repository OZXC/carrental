using CarRental.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CarRental.Api.Data;

internal static class DemoDataSeeder
{
    public static async Task SeedDevelopmentDataAsync(
        CarRentalDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.Vehicles.AnyAsync(cancellationToken))
        {
            db.Vehicles.AddRange(DemoData.Vehicles);
            await db.SaveChangesAsync(cancellationToken);
        }

        if (!await db.Vehicles.AnyAsync(
                vehicle => vehicle.Id == DemoData.CityCompactId,
                cancellationToken))
        {
            return;
        }

        var reservation = await db.Reservations
            .SingleOrDefaultAsync(
                item => item.Id == DemoData.SampleReservationId,
                cancellationToken);

        if (reservation is not null && !reservation.IsSampleData)
        {
            return;
        }

        var pickupDate = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(1);
        var returnDate = pickupDate.AddDays(3);

        if (reservation is null)
        {
            db.Reservations.Add(new Reservation
            {
                Id = DemoData.SampleReservationId,
                VehicleId = DemoData.CityCompactId,
                PickupDate = pickupDate,
                ReturnDate = returnDate,
                Status = ReservationStatus.Confirmed,
                IsSampleData = true,
            });
        }
        else
        {
            reservation.PickupDate = pickupDate;
            reservation.ReturnDate = returnDate;
            reservation.Status = ReservationStatus.Confirmed;
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
