import type { WheelSpin } from '../types/wheelSpin'

export interface WinCount {
  restaurantName: string
  wins: number
}

function sameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** The latest spin made today (local time), if any. `spins` is newest first. */
export function todaysPick(spins: WheelSpin[], now: Date = new Date()): WheelSpin | null {
  return spins.find((spin) => sameLocalDay(new Date(spin.spunAtUtc), now)) ?? null
}

/** Spins of one wheel this calendar month (local time), ranked by wins, ties by name. */
export function winsThisMonth(spins: WheelSpin[], wheelName: string, now: Date = new Date()): { total: number; ranked: WinCount[] } {
  const counts = new Map<string, number>()
  let total = 0
  for (const spin of spins) {
    const at = new Date(spin.spunAtUtc)
    if (spin.wheelName !== wheelName || at.getFullYear() !== now.getFullYear() || at.getMonth() !== now.getMonth()) continue
    total++
    counts.set(spin.restaurantName, (counts.get(spin.restaurantName) ?? 0) + 1)
  }
  const ranked = [...counts]
    .map(([restaurantName, wins]) => ({ restaurantName, wins }))
    .sort((a, b) => b.wins - a.wins || a.restaurantName.localeCompare(b.restaurantName))
  return { total, ranked }
}

/** "THU 10" in the user's locale-independent short form used by the Recent spins timeline. */
export function spinDayLabel(spunAtUtc: string): string {
  const at = new Date(spunAtUtc)
  const day = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][at.getDay()]
  return `${day} ${String(at.getDate()).padStart(2, '0')}`
}
