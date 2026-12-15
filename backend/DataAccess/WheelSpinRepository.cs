using Base.Contracts.DTO;
using Base.DataAccess.EF;
using Contracts.DataAccess;
using DataAccess.Context;
using Domain;
using DTO.DataAccess;

namespace DataAccess;

public class WheelSpinRepository
    : BaseRepository<WheelSpin, WheelSpinEntity, IMapper<WheelSpin, WheelSpinEntity>>, IWheelSpinRepository
{
    public WheelSpinRepository(
        AppDbContext repositoryDbContext,
        IMapper<WheelSpin, WheelSpinEntity> repositoryMapper)
        : base(repositoryDbContext, repositoryMapper)
    {
    }
}
