using Base.Contracts.DTO;
using Domain;

namespace Application.Mappers;

public class WheelSpinIdentityMapper : IMapper<WheelSpin, WheelSpin>
{
    public WheelSpin? Map(WheelSpin? entity)
    {
        return entity;
    }

    public IEnumerable<WheelSpin>? Map(IEnumerable<WheelSpin>? entities)
    {
        return entities;
    }
}
