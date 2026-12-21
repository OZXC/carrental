using CarRental.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CarRental.Api.Data;

public sealed class CarRentalDbContext(DbContextOptions<CarRentalDbContext> options)
    : DbContext(options)
{
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();

    public DbSet<Reservation> Reservations => Set<Reservation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var vehicles = modelBuilder.Entity<Vehicle>();
        vehicles.HasKey(vehicle => vehicle.Id);
        vehicles.Property(vehicle => vehicle.Name).HasMaxLength(120).IsRequired();
        vehicles.Property(vehicle => vehicle.Category).HasMaxLength(60).IsRequired();
        vehicles.Property(vehicle => vehicle.Transmission).HasMaxLength(40).IsRequired();
        vehicles.Property(vehicle => vehicle.FuelType).HasMaxLength(40).IsRequired();
        vehicles.Property(vehicle => vehicle.Currency).HasMaxLength(3).IsRequired();
        vehicles.Property(vehicle => vehicle.ImageUrl).HasMaxLength(2048).IsRequired();
        vehicles.Property(vehicle => vehicle.DailyRate).HasPrecision(10, 2);
        vehicles.HasIndex(vehicle => new { vehicle.IsActive, vehicle.Name });

        var reservations = modelBuilder.Entity<Reservation>();
        reservations.HasKey(reservation => reservation.Id);
        reservations.Property(reservation => reservation.Status)
            .HasConversion<string>()
            .HasMaxLength(20);
        reservations.HasOne(reservation => reservation.Vehicle)
            .WithMany(vehicle => vehicle.Reservations)
            .HasForeignKey(reservation => reservation.VehicleId)
            .OnDelete(DeleteBehavior.Restrict);
        reservations.HasIndex(reservation => new
        {
            reservation.VehicleId,
            reservation.Status,
            reservation.PickupDate,
            reservation.ReturnDate,
        });
    }
}
