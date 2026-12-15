using Base.Contracts.DTO;
using Domain;

namespace DTO.DataAccess.Mappers;

public class WheelSpinEntityMapper : IMapper<WheelSpin, WheelSpinEntity>
{
    public WheelSpin? Map(WheelSpinEntity? entity)
    {
        return entity == null ? null : new WheelSpin
        {
            Id = entity.Id,
            UserId = entity.UserId,
            WheelName = entity.WheelName,
            RestaurantName = entity.RestaurantName,
            OfferText = entity.OfferText,
            OfferPrice = entity.OfferPrice,
            SpunAtUtc = entity.SpunAtUtc,
        };
    }

    public IEnumerable<WheelSpin>? Map(IEnumerable<WheelSpinEntity>? entities)
    {
        return entities?.Select(entity => Map(entity)!);
    }

    public WheelSpinEntity? Map(WheelSpin? entity)
    {
        return entity == null ? null : new WheelSpinEntity
        {
            Id = entity.Id,
            UserId = entity.UserId,
            WheelName = entity.WheelName,
            RestaurantName = entity.RestaurantName,
            OfferText = entity.OfferText,
            OfferPrice = entity.OfferPrice,
            SpunAtUtc = entity.SpunAtUtc,
        };
    }

    public IEnumerable<WheelSpinEntity>? Map(IEnumerable<WheelSpin>? entities)
    {
        return entities?.Select(entity => Map(entity)!);
    }
}
