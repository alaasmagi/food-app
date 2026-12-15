using Domain;
using DTO.DataAccess.Mappers;
using DTO.Web;
using DTO.Web.Mappers;

namespace Tests;

public class WheelSpinMapperTests
{
    private static readonly DateTime SpunAt = new(2026, 12, 10, 11, 30, 0, DateTimeKind.Utc);

    [Fact]
    public void EntityMapper_RoundTripsEveryField()
    {
        var mapper = new WheelSpinEntityMapper();
        var spin = new WheelSpin
        {
            Id = Guid.NewGuid(),
            UserId = Guid.NewGuid(),
            WheelName = "Lunch picks",
            RestaurantName = "F-hoone",
            OfferText = "Chicken curry",
            OfferPrice = "6.90 EUR",
            SpunAtUtc = SpunAt,
        };

        var roundTripped = mapper.Map(mapper.Map(spin))!;

        Assert.Equal(spin.Id, roundTripped.Id);
        Assert.Equal(spin.UserId, roundTripped.UserId);
        Assert.Equal(spin.WheelName, roundTripped.WheelName);
        Assert.Equal(spin.RestaurantName, roundTripped.RestaurantName);
        Assert.Equal(spin.OfferText, roundTripped.OfferText);
        Assert.Equal(spin.OfferPrice, roundTripped.OfferPrice);
        Assert.Equal(spin.SpunAtUtc, roundTripped.SpunAtUtc);
    }

    [Fact]
    public void DtoMapper_ToDomain_AssignsIdAndIgnoresClientSpunAt()
    {
        var spin = new WheelSpinDtoMapper().Map(new WheelSpinDto
        {
            WheelName = "Lunch picks",
            RestaurantName = "F-hoone",
            SpunAtUtc = SpunAt,
        })!;

        Assert.NotEqual(Guid.Empty, spin.Id);
        Assert.Equal(default, spin.SpunAtUtc);
        Assert.Equal("F-hoone", spin.RestaurantName);
    }

    [Fact]
    public void DtoMapper_ToDto_CarriesSpunAt()
    {
        var dto = new WheelSpinDtoMapper().Map(new WheelSpin
        {
            Id = Guid.NewGuid(),
            WheelName = "Lunch picks",
            RestaurantName = "F-hoone",
            OfferPrice = "6.90 EUR",
            SpunAtUtc = SpunAt,
        })!;

        Assert.Equal(SpunAt, dto.SpunAtUtc);
        Assert.Equal("6.90 EUR", dto.OfferPrice);
    }
}
