using Base.Contracts.DTO;
using Base.DTO;
using Contracts.Application;
using Contracts.DataAccess;
using Domain;

namespace Application;

public class WheelSpinService(
    IWheelSpinRepository wheelSpinRepository,
    Base.Contracts.DataAccess.IBaseUow uow,
    IMapper<WheelSpin, WheelSpin> mapper,
    TimeProvider timeProvider)
    : OwnershipScopedService<WheelSpin, IWheelSpinRepository>(uow, wheelSpinRepository, mapper), IWheelSpinService
{
    public override async Task<IMethodResponse<WheelSpin>> CreateAsync(WheelSpin entity, Guid actor = default)
    {
        var validationError = entity.Validate();
        if (validationError != null)
        {
            return MethodResponse<WheelSpin>.Failure(new Error(WheelSpinErrorCodes.Validation, validationError));
        }

        // The spin time is the server's, so a client clock can't backdate history.
        entity.SpunAtUtc = timeProvider.GetUtcNow().UtcDateTime;
        return await base.CreateAsync(entity, actor);
    }
}
