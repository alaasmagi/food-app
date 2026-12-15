import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useWheelSpinsStore } from './wheelSpins'
import type { WheelSpin } from '../types/wheelSpin'

function spin(over: Partial<WheelSpin> = {}): WheelSpin {
  return {
    id: 's1',
    wheelName: 'Lunch picks',
    restaurantName: 'F-hoone',
    offerText: null,
    offerPrice: null,
    spunAtUtc: '2026-12-10T11:00:00Z',
    ...over,
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('wheelSpins store', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.unstubAllGlobals())

  it('loads spins once', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json([spin({ id: 's2', wheelName: 'Friday' }), spin()]))
    vi.stubGlobal('fetch', fetchMock)

    const store = useWheelSpinsStore()
    await store.loadSpins()
    await store.loadSpins()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/v1/wheel-spins')
    expect(store.latestWheelName).toBe('Friday')
  })

  it('recordSpin POSTs and puts the new spin first', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(spin({ id: 'new', restaurantName: 'Vapiano' }), 201))
    vi.stubGlobal('fetch', fetchMock)

    const store = useWheelSpinsStore()
    store.list = [spin()]
    await store.recordSpin({ wheelName: 'Lunch picks', restaurantName: 'Vapiano', offerText: 'Penne', offerPrice: '7.50 EUR' })

    const [, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ wheelName: 'Lunch picks', restaurantName: 'Vapiano', offerText: 'Penne', offerPrice: '7.50 EUR' })
    expect(store.list.map((s) => s.id)).toEqual(['new', 's1'])
  })

  it('surfaces a failed save', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 400)))
    await expect(
      useWheelSpinsStore().recordSpin({ wheelName: 'W', restaurantName: 'R', offerText: null, offerPrice: null }),
    ).rejects.toThrow('Failed to save spin (400)')
  })
})
