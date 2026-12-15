import type { DailyOffer, Restaurant } from '../types/restaurant'

export interface RestaurantToday {
  restaurant: Restaurant
  offers: DailyOffer[]
  // null when there is no origin to measure from.
  meters: number | null
}

export interface CheapestOffer {
  offer: DailyOffer
  price: number
  restaurant: Restaurant
  meters: number | null
}

export interface TodayStats {
  offerCount: number
  averagePrice: number | null
  cheapest: CheapestOffer[]
  nearest: { restaurant: Restaurant; meters: number } | null
}

export interface LunchWindow {
  endLabel: string
  remainingLabel: string
  // 0..1 share of the window already elapsed.
  progress: number
}

/** "6,90 EUR" / "6.90 €" -> 6.9; null when the text holds no number. */
export function parsePrice(text: string | null): number | null {
  const match = text?.match(/\d+(?:[.,]\d+)?/)
  return match ? Number(match[0].replace(',', '.')) : null
}

export function formatEuro(value: number): string {
  return `${value.toFixed(2)} €`
}

/** Today's numbers over the given restaurants (only those whose offers are already loaded). */
export function computeTodayStats(items: RestaurantToday[], cheapestLimit = 4): TodayStats {
  const priced: CheapestOffer[] = []
  let offerCount = 0
  for (const { restaurant, offers, meters } of items) {
    offerCount += offers.length
    for (const offer of offers) {
      const price = parsePrice(offer.offerPrice)
      if (price != null) priced.push({ offer, price, restaurant, meters })
    }
  }
  const averagePrice = priced.length ? priced.reduce((sum, p) => sum + p.price, 0) / priced.length : null
  const cheapest = [...priced].sort((a, b) => a.price - b.price).slice(0, cheapestLimit)

  let nearest: TodayStats['nearest'] = null
  for (const { restaurant, meters } of items) {
    if (meters != null && (!nearest || meters < nearest.meters)) nearest = { restaurant, meters }
  }
  return { offerCount, averagePrice, cheapest, nearest }
}

/** "11:00–15:00" (any dash) -> minutes since midnight; null when it isn't a time range. */
export function parseTimeWindow(text: string): { start: number; end: number } | null {
  const match = text.match(/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/)
  if (!match) return null
  const [, sh, sm, eh, em] = match.map(Number)
  const start = sh * 60 + sm
  const end = eh * 60 + em
  return end > start ? { start, end } : null
}

/** Countdown to the end of a restaurant's offer window; null unless the window is open right now. */
export function lunchWindow(offerTimeText: string, now: Date = new Date()): LunchWindow | null {
  const window = parseTimeWindow(offerTimeText)
  if (!window) return null
  const minute = now.getHours() * 60 + now.getMinutes()
  if (minute < window.start || minute >= window.end) return null
  const left = window.end - minute
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    endLabel: `${pad(Math.floor(window.end / 60))}:${pad(window.end % 60)}`,
    remainingLabel: `${Math.floor(left / 60)}:${pad(left % 60)}`,
    progress: (minute - window.start) / (window.end - window.start),
  }
}
