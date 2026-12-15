import { describe, expect, it } from 'vitest'
import { computeTodayStats, formatEuro, lunchWindow, parsePrice, parseTimeWindow } from './todayStats'
import type { Restaurant } from '../types/restaurant'

function restaurant(name: string): Restaurant {
  return {
    id: name, concurrencyToken: 't', name, city: 'Tallinn', latitude: 59.4, longitude: 24.7,
    offerTimeText: '11:00–15:00', parkingInfo: '', openingInfo: '', hasOffers: true, isFastFood: false,
    offersResourceUrl: null, offerProviderId: null,
  }
}

describe('parsePrice', () => {
  it('reads dot and comma decimals and ignores the currency', () => {
    expect(parsePrice('6.90 EUR')).toBe(6.9)
    expect(parsePrice('4,50 €')).toBe(4.5)
    expect(parsePrice('Free')).toBeNull()
    expect(parsePrice(null)).toBeNull()
  })

  it('formats euros with two decimals', () => {
    expect(formatEuro(6.9)).toBe('6.90 €')
  })
})

describe('computeTodayStats', () => {
  const a = restaurant('F-hoone')
  const b = restaurant('Lendav Taldrik')
  const stats = computeTodayStats([
    { restaurant: a, meters: 350, offers: [
      { offerText: 'Chicken curry', offerPrice: '6.90 EUR' },
      { offerText: 'Beetroot soup', offerPrice: '4.50 EUR' },
    ] },
    { restaurant: b, meters: 600, offers: [
      { offerText: 'Pad thai', offerPrice: '6.50 EUR' },
      { offerText: 'Daily special', offerPrice: null },
    ] },
  ], 2)

  it('counts every offer and averages only the priced ones', () => {
    expect(stats.offerCount).toBe(4)
    expect(stats.averagePrice).toBeCloseTo((6.9 + 4.5 + 6.5) / 3)
  })

  it('ranks the cheapest offers up to the limit', () => {
    expect(stats.cheapest.map((c) => c.offer.offerText)).toEqual(['Beetroot soup', 'Pad thai'])
    expect(stats.cheapest[0].restaurant).toBe(a)
  })

  it('picks the nearest restaurant that has a distance', () => {
    expect(stats.nearest).toEqual({ restaurant: a, meters: 350 })
  })

  it('has no average or nearest without data', () => {
    const empty = computeTodayStats([{ restaurant: a, meters: null, offers: [] }])
    expect(empty).toEqual({ offerCount: 0, averagePrice: null, cheapest: [], nearest: null })
  })
})

describe('lunch window', () => {
  it('parses any dash between two times', () => {
    expect(parseTimeWindow('11:00–15:00')).toEqual({ start: 660, end: 900 })
    expect(parseTimeWindow('11.30-14.30')).toEqual({ start: 690, end: 870 })
    expect(parseTimeWindow('Mon–Fri')).toBeNull()
  })

  it('counts down to the end while the window is open', () => {
    const w = lunchWindow('11:00–15:00', new Date(2026, 11, 10, 13, 18))
    expect(w).toEqual({ endLabel: '15:00', remainingLabel: '1:42', progress: (138 / 240) })
  })

  it('is null before and after the window', () => {
    expect(lunchWindow('11:00–15:00', new Date(2026, 11, 10, 10, 59))).toBeNull()
    expect(lunchWindow('11:00–15:00', new Date(2026, 11, 10, 15, 0))).toBeNull()
  })
})
