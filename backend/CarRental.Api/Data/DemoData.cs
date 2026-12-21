using CarRental.Api.Models;

namespace CarRental.Api.Data;

internal static class DemoData
{
    public static readonly Guid CityCompactId =
        new("8d5773dd-40f4-4a63-b31a-3ca81528b1e1");

    public static readonly Guid SampleReservationId =
        new("b8e3d8fb-9697-4ab4-9125-1fed7cb01981");

    public static readonly Vehicle[] Vehicles =
    [
        new()
        {
            Id = CityCompactId,
            Name = "City compact",
            Category = "Compact",
            Transmission = "Automatic",
            FuelType = "Petrol",
            Seats = 4,
            DailyRate = 48m,
            Currency = "USD",
            ImageUrl = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80",
            IsActive = true,
        },
        new()
        {
            Id = new Guid("7740445e-46f2-4595-9700-1bb3937e4f21"),
            Name = "Comfort sedan",
            Category = "Comfort",
            Transmission = "Automatic",
            FuelType = "Hybrid",
            Seats = 5,
            DailyRate = 72m,
            Currency = "USD",
            ImageUrl = "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1000&q=80",
            IsActive = true,
        },
        new()
        {
            Id = new Guid("58f40a1f-1f54-45b1-8935-687daff22b59"),
            Name = "Sport coupe",
            Category = "Sport",
            Transmission = "Automatic",
            FuelType = "Petrol",
            Seats = 4,
            DailyRate = 89m,
            Currency = "USD",
            ImageUrl = "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=80",
            IsActive = true,
        },
        new()
        {
            Id = new Guid("ecbc7b33-71a7-4e16-a4cc-69361f2075d0"),
            Name = "Premium roadster",
            Category = "Premium",
            Transmission = "Automatic",
            FuelType = "Petrol",
            Seats = 2,
            DailyRate = 96m,
            Currency = "USD",
            ImageUrl = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
            IsActive = true,
        },
    ];
}
