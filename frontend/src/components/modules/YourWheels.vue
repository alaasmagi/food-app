<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import ModuleCard from './ModuleCard.vue'
import Icon from '../design-system/Icon.vue'
import mark from '../../assets/brand/mark.svg'
import { useWheelsStore } from '../../stores/wheels'

/** Figma "Module / Your wheels": each saved wheel links to the Wheels page with it selected. */
const wheels = useWheelsStore()
const { list } = storeToRefs(wheels)
const router = useRouter() as ReturnType<typeof useRouter> | undefined

onMounted(() => {
  wheels.loadWheels().catch(() => {})
})
</script>

<template>
  <ModuleCard v-if="list.length" title="Your wheels" :meta="`${list.length} ${list.length === 1 ? 'wheel' : 'wheels'}`">
    <ul class="your-wheels">
      <li v-for="wheel in list" :key="wheel.id">
        <button type="button" class="your-wheels__row" @click="router?.push({ name: 'wheel', query: { wheel: wheel.id } })">
          <img :src="mark" alt="" class="your-wheels__mark" />
          <span class="your-wheels__text">
            <span class="your-wheels__name">{{ wheel.name }}</span>
            <span class="your-wheels__meta">{{ wheel.restaurantNames.length }} restaurants</span>
          </span>
          <Icon name="chevron-right" :size="16" />
        </button>
      </li>
    </ul>
  </ModuleCard>
</template>

<style scoped>
.your-wheels { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; list-style: none; }
.your-wheels li + li { padding-top: 14px; border-top: var(--border-thin) solid var(--color-border-subtle); }
.your-wheels__row { display: flex; align-items: center; gap: var(--space-3); width: 100%; padding: 0; border: 0; background: none; color: var(--color-text-secondary); text-align: left; cursor: pointer; }
.your-wheels__row:focus-visible { outline: var(--border-thick) solid var(--color-focus-ring); outline-offset: 2px; border-radius: var(--radius-sm); }
.your-wheels__row:hover .your-wheels__name { text-decoration: underline; text-underline-offset: 3px; }
.your-wheels__mark { flex-shrink: 0; width: 32px; height: 32px; }
.your-wheels__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-0-5); min-width: 0; }
.your-wheels__name { font-size: 14px; line-height: normal; font-weight: var(--weight-semibold); color: var(--color-text-primary); }
.your-wheels__meta { font-family: var(--font-mono); font-size: 10px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.04em; text-transform: uppercase; color: var(--color-text-muted); }
</style>
