import { describe, expect, it } from 'vitest'
import { spinDayLabel, todaysPick, winsThisMonth } from './spinStats'
import type { WheelSpin } from '../types/wheelSpin'

function spin(restaurantName: string, at: Date, wheelName = 'Lunch picks'): WheelSpin {
  return { id: `${restaurantName}-${at.getTime()}`, wheelName, restaurantName, offerText: null, offerPrice: null, spunAtUtc: at.toISOString() }
}

const now = new Date(2026, 11, 10, 12, 0)

describe('spin stats', () => {
  it("today's pick is the newest spin from today", () => {
    const spins = [spin('Vapiano', new Date(2026, 11, 10, 11, 0)), spin('F-hoone', new Date(2026, 11, 10, 9, 0))]
    expect(todaysPick(spins, now)?.restaurantName).toBe('Vapiano')
    expect(todaysPick([spin('F-hoone', new Date(2026, 11, 9, 12, 0))], now)).toBeNull()
  })

  it('counts this month’s wins for one wheel only', () => {
    const spins = [
      spin('Vapiano', new Date(2026, 11, 10)),
      spin('F-hoone', new Date(2026, 11, 9)),
      spin('Vapiano', new Date(2026, 11, 2)),
      spin('Vapiano', new Date(2026, 10, 30)),
      spin('Hesburger', new Date(2026, 11, 8), 'Friday treats'),
    ]
    expect(winsThisMonth(spins, 'Lunch picks', now)).toEqual({
      total: 3,
      ranked: [{ restaurantName: 'Vapiano', wins: 2 }, { restaurantName: 'F-hoone', wins: 1 }],
    })
  })

  it('labels a spin with its weekday and day of month', () => {
    expect(spinDayLabel(new Date(2026, 11, 10, 12, 0).toISOString())).toBe('THU 10')
    expect(spinDayLabel(new Date(2026, 11, 4, 12, 0).toISOString())).toBe('FRI 04')
  })
})
