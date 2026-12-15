using Asp.Versioning;
using Contracts.Application;
using DTO.Web;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;
using Web.Configuration;
using IMapper = Base.Contracts.DTO.IMapper<DTO.Web.WheelSpinDto, Domain.WheelSpin>;

namespace Web.API.Controllers;

[ApiController]
[ApiVersion(1.0)]
[EnableRateLimiting(RateLimitPolicies.Api)]
[Route("api/v{version:apiVersion}/wheel-spins")]
[Produces("application/json")]
[ApiBearerAuthorize]
public class WheelSpinsController(
    IWheelSpinService wheelSpinService,
    ICurrentActorAccessor currentActorAccessor,
    IMapper mapper) : ApiControllerBase
{
    protected override IReadOnlyDictionary<string, int> ErrorStatusCodes { get; } = new Dictionary<string, int>
    {
        [WheelSpinErrorCodes.Validation] = StatusCodes.Status400BadRequest,
    };

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WheelSpinDto>>> GetAll()
    {
        if (!TryGetActorId(currentActorAccessor, out var actorId, out var unauthorized))
        {
            return unauthorized;
        }

        var result = await wheelSpinService.GetAllAsync(actorId);
        if (!result.Successful)
        {
            return ToProblem(result.Error);
        }

        return Ok(mapper.Map(result.Value)?.OrderByDescending(spin => spin.SpunAtUtc).ToList() ?? []);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<WheelSpinDto>> GetById(Guid id)
    {
        if (!TryGetActorId(currentActorAccessor, out var actorId, out var unauthorized))
        {
            return unauthorized;
        }

        var result = await wheelSpinService.GetByIdAsync(id, actorId);
        if (!result.Successful)
        {
            return ToProblem(result.Error);
        }

        return Ok(mapper.Map(result.Value));
    }

    [HttpPost]
    public async Task<ActionResult<WheelSpinDto>> Create(WheelSpinDto input)
    {
        if (!TryGetActorId(currentActorAccessor, out var actorId, out var unauthorized))
        {
            return unauthorized;
        }

        var wheelSpin = mapper.Map(input);
        if (wheelSpin == null)
        {
            return Problem(statusCode: StatusCodes.Status400BadRequest, title: "Invalid WheelSpin payload.");
        }

        var result = await wheelSpinService.CreateAsync(wheelSpin, actorId);
        if (!result.Successful)
        {
            return ToProblem(result.Error);
        }

        var output = mapper.Map(result.Value)!;
        return CreatedAtAction(nameof(GetById), new { version = "1", id = output.Id }, output);
    }
}
