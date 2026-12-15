using Application;
using Application.Mappers;
using Contracts.Application;
using DataAccess;
using DataAccess.Context;
using Domain;
using DTO.DataAccess.Mappers;

namespace Tests;

public class WheelSpinServiceTests
{
    private static readonly DateTimeOffset FakeNow = new(2026, 12, 10, 11, 30, 0, TimeSpan.Zero);

    [Fact]
    public async Task CreateAsync_StampsServerTimeAndPersists()
    {
        await using var context = TestAppDbContextFactory.CreateInMemory();
        var actor = Guid.NewGuid();
        var service = CreateService(context);

        var result = await service.CreateAsync(
            new WheelSpin
            {
                Id = Guid.NewGuid(),
                WheelName = "Lunch picks",
                RestaurantName = "Vapiano Solaris",
                OfferText = "Penne arrabbiata",
                OfferPrice = "7.50 EUR",
                SpunAtUtc = new DateTime(2000, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            },
            actor);

        Assert.True(result.Successful);
        Assert.Equal(FakeNow.UtcDateTime, result.Value!.SpunAtUtc);

        var all = await service.GetAllAsync(actor);
        var spin = Assert.Single(all.Value!);
        Assert.Equal("Vapiano Solaris", spin.RestaurantName);
        Assert.Equal("7.50 EUR", spin.OfferPrice);
        Assert.Equal(actor, spin.UserId);
    }

    [Theory]
    [InlineData("", "Vapiano Solaris")]
    [InlineData("Lunch picks", " ")]
    public async Task CreateAsync_MissingNames_FailsValidation(string wheelName, string restaurantName)
    {
        await using var context = TestAppDbContextFactory.CreateInMemory();

        var result = await CreateService(context).CreateAsync(
            new WheelSpin { Id = Guid.NewGuid(), WheelName = wheelName, RestaurantName = restaurantName },
            Guid.NewGuid());

        Assert.False(result.Successful);
        Assert.Equal(WheelSpinErrorCodes.Validation, result.Error!.Code);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsOnlyTheActorsSpins()
    {
        await using var context = TestAppDbContextFactory.CreateInMemory();
        var service = CreateService(context);
        var me = Guid.NewGuid();
        await service.CreateAsync(new WheelSpin { Id = Guid.NewGuid(), WheelName = "Mine", RestaurantName = "A" }, me);
        await service.CreateAsync(new WheelSpin { Id = Guid.NewGuid(), WheelName = "Theirs", RestaurantName = "B" }, Guid.NewGuid());

        var result = await service.GetAllAsync(me);

        Assert.Equal("Mine", Assert.Single(result.Value!).WheelName);
    }

    private static WheelSpinService CreateService(AppDbContext context)
    {
        return new WheelSpinService(
            new WheelSpinRepository(context, new WheelSpinEntityMapper()),
            new DataAccessUow(context),
            new WheelSpinIdentityMapper(),
            new FixedTimeProvider(FakeNow));
    }
}
