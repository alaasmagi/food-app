using System.ComponentModel.DataAnnotations;
using Base.Domain;

namespace DTO.Web;

public class WheelSpinDto : BaseEntity
{
    [Required]
    [StringLength(256)]
    public string WheelName { get; set; } = default!;

    [Required]
    [StringLength(256)]
    public string RestaurantName { get; set; } = default!;

    [StringLength(1024)]
    public string? OfferText { get; set; }

    [StringLength(64)]
    public string? OfferPrice { get; set; }

    // Set by the server on create; ignored on input.
    public DateTime SpunAtUtc { get; set; }
}
