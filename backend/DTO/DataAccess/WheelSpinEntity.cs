using System.ComponentModel.DataAnnotations;
using Base.Domain;

namespace DTO.DataAccess;

public class WheelSpinEntity : BaseEntityUserWithMeta
{
    [Required]
    [MaxLength(256)]
    public string WheelName { get; set; } = default!;

    [Required]
    [MaxLength(256)]
    public string RestaurantName { get; set; } = default!;

    [MaxLength(1024)]
    public string? OfferText { get; set; }

    [MaxLength(64)]
    public string? OfferPrice { get; set; }

    public DateTime SpunAtUtc { get; set; }
}
