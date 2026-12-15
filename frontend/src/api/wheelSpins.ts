import { apiFetch } from './client'
import type { WheelSpin } from '../types/wheelSpin'

const WHEEL_SPINS = '/api/v1/wheel-spins'

export interface WheelSpinInput {
  wheelName: string
  restaurantName: string
  offerText: string | null
  offerPrice: string | null
}

/** The signed-in user's spins, newest first. */
export async function getWheelSpins(): Promise<WheelSpin[]> {
  const response = await apiFetch(WHEEL_SPINS)
  if (!response.ok) {
    throw new Error(`Failed to load spins (${response.status})`)
  }
  return (await response.json()) as WheelSpin[]
}

export async function createWheelSpin(input: WheelSpinInput): Promise<WheelSpin> {
  const response = await apiFetch(WHEEL_SPINS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    throw new Error(`Failed to save spin (${response.status})`)
  }
  return (await response.json()) as WheelSpin
}
