namespace CarRental.Api.Models;

public sealed class Reservation
{
    public Guid Id { get; set; }

    public Guid VehicleId { get; set; }

    public DateOnly PickupDate { get; set; }

    public DateOnly ReturnDate { get; set; }

    public ReservationStatus Status { get; set; }

    public bool IsSampleData { get; set; }

    public Vehicle Vehicle { get; set; } = null!;
}
