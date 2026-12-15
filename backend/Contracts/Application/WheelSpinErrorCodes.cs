namespace Contracts.Application;

public static class WheelSpinErrorCodes
{
    // Missing wheel or restaurant name on create. Maps to HTTP 400.
    public const string Validation = "WHEEL_SPIN_VALIDATION";
}
