import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { createWheelSpin, getWheelSpins, type WheelSpinInput } from '../api/wheelSpins'
import type { WheelSpin } from '../types/wheelSpin'

export const useWheelSpinsStore = defineStore('wheelSpins', () => {
  // Newest first, as the API returns them.
  const list = ref<WheelSpin[]>([])
  let loaded = false

  async function loadSpins(): Promise<void> {
    if (loaded) return
    list.value = await getWheelSpins()
    loaded = true
  }

  async function recordSpin(input: WheelSpinInput): Promise<void> {
    const created = await createWheelSpin(input)
    list.value = [created, ...list.value]
  }

  // The wheel the modules describe by default: the one spun most recently.
  const latestWheelName = computed(() => list.value[0]?.wheelName ?? null)

  return { list, latestWheelName, loadSpins, recordSpin }
})
