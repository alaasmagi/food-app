using Base.Domain;

namespace Domain;

public class WheelSpin : BaseEntityUser
{
    // Names and the offer are frozen at spin time, like UserWheel.RestaurantNames.
    public string WheelName { get; set; } = default!;
    public string RestaurantName { get; set; } = default!;
    public string? OfferText { get; set; }
    public string? OfferPrice { get; set; }
    public DateTime SpunAtUtc { get; set; }

    public string? Validate()
    {
        if (string.IsNullOrWhiteSpace(WheelName))
        {
            return "WheelName is required.";
        }

        if (string.IsNullOrWhiteSpace(RestaurantName))
        {
            return "RestaurantName is required.";
        }

        return null;
    }
}
