namespace CarRental.Api.Models;

public sealed class Vehicle
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string Transmission { get; set; } = string.Empty;

    public string FuelType { get; set; } = string.Empty;

    public int Seats { get; set; }

    public decimal DailyRate { get; set; }

    public string Currency { get; set; } = string.Empty;

    public string ImageUrl { get; set; } = string.Empty;

    public bool IsActive { get; set; }

    public ICollection<Reservation> Reservations { get; } = new List<Reservation>();
}
