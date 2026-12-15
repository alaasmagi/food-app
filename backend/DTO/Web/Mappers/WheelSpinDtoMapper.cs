using Base.Contracts.DTO;
using Domain;

namespace DTO.Web.Mappers;

public class WheelSpinDtoMapper : IMapper<WheelSpinDto, WheelSpin>
{
    public WheelSpinDto? Map(WheelSpin? entity)
    {
        return entity == null ? null : new WheelSpinDto
        {
            Id = entity.Id,
            WheelName = entity.WheelName,
            RestaurantName = entity.RestaurantName,
            OfferText = entity.OfferText,
            OfferPrice = entity.OfferPrice,
            SpunAtUtc = entity.SpunAtUtc,
        };
    }

    public IEnumerable<WheelSpinDto>? Map(IEnumerable<WheelSpin>? entities)
    {
        return entities?.Select(entity => Map(entity)!);
    }

    public WheelSpin? Map(WheelSpinDto? entity)
    {
        return entity == null ? null : new WheelSpin
        {
            Id = entity.Id == Guid.Empty ? Guid.NewGuid() : entity.Id,
            WheelName = entity.WheelName,
            RestaurantName = entity.RestaurantName,
            OfferText = entity.OfferText,
            OfferPrice = entity.OfferPrice,
        };
    }

    public IEnumerable<WheelSpin>? Map(IEnumerable<WheelSpinDto>? entities)
    {
        return entities?.Select(entity => Map(entity)!);
    }
}
