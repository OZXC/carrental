using CarRental.Api.Contracts;
using CarRental.Api.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace CarRental.Api.Endpoints;

public static class VehicleEndpoints
{
    public static void MapVehicles(this WebApplication app)
    {
        app.MapGet("/api/vehicles", async Task<Results<
            Ok<VehicleCatalogResponse>,
            BadRequest<ProblemDetails>>> (
            DateOnly? pickupDate,
            DateOnly? returnDate,
            IVehicleService vehicleService,
            CancellationToken cancellationToken) =>
        {
            if (pickupDate is DateOnly requestedPickupDate &&
                returnDate is DateOnly requestedReturnDate)
            {
                if (requestedReturnDate <= requestedPickupDate)
                {
                    return TypedResults.BadRequest(new ProblemDetails
                    {
                        Status = StatusCodes.Status400BadRequest,
                        Title = "Invalid rental dates",
                        Detail = "The return date must be later than the pickup date.",
                    });
                }

                var availableVehicles = await vehicleService.GetAvailableVehiclesAsync(
                    requestedPickupDate,
                    requestedReturnDate,
                    cancellationToken);

                return TypedResults.Ok(
                    new VehicleCatalogResponse(availableVehicles, IsSampleData: true));
            }

            if (pickupDate is null && returnDate is null)
            {
                var activeVehicles = await vehicleService.GetActiveVehiclesAsync(
                    cancellationToken);

                return TypedResults.Ok(
                    new VehicleCatalogResponse(activeVehicles, IsSampleData: true));
            }

            return TypedResults.BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Both rental dates are required",
                Detail = "Provide both pickupDate and returnDate, or omit both to list the active fleet.",
            });
        })
        .WithName("GetVehicles")
        .WithSummary("List vehicles or search availability")
        .WithDescription(
            "Returns active sample vehicles. Supply both ISO calendar dates to exclude vehicles with overlapping confirmed reservations. The return date is exclusive.")
        .Produces<VehicleCatalogResponse>(StatusCodes.Status200OK)
        .ProducesProblem(StatusCodes.Status400BadRequest);
    }
}
