// Matches backend DTO/Web/WheelSpinDto.cs. Names and the offer are a frozen snapshot from spin time.
export interface WheelSpin {
  id: string
  wheelName: string
  restaurantName: string
  offerText: string | null
  offerPrice: string | null
  spunAtUtc: string
}
