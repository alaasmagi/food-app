<script setup lang="ts">
import ModuleCard from './ModuleCard.vue'
import Icon, { type IconName } from '../design-system/Icon.vue'

/** Figma "Module / How it works": the three-step explainer shown before a user has a place. */
const steps: { icon: IconName; title: string; text: string }[] = [
  { icon: 'map-pin', title: 'Save a place', text: 'Work, Home or anywhere you eat.' },
  { icon: 'utensils', title: 'See today’s offers', text: 'Menus and prices, every morning.' },
  { icon: 'pie-chart', title: 'Spin a wheel', text: 'Let the wheel decide lunch.' },
]
</script>

<template>
  <ModuleCard title="How FoodRoulette works">
    <ol class="how">
      <li v-for="(step, index) in steps" :key="step.title" class="how__step">
        <span class="how__icon"><Icon :name="step.icon" :size="20" /></span>
        <span class="how__text">
          <span class="how__title">{{ step.title }}</span>
          <span class="how__body">{{ step.text }}</span>
        </span>
        <span class="how__index">{{ String(index + 1).padStart(2, '0') }}</span>
      </li>
    </ol>
  </ModuleCard>
</template>

<style scoped>
.how { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; list-style: none; }
.how__step { display: flex; align-items: center; gap: 14px; }
.how__icon { display: inline-flex; flex-shrink: 0; padding: var(--space-2-5); border-radius: var(--radius-full); background: var(--color-accent-subtle); color: var(--color-accent-text); }
.how__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-0-5); min-width: 0; }
.how__title { font-size: 14px; line-height: normal; font-weight: var(--weight-semibold); color: var(--color-text-primary); }
.how__body { font-size: 12px; line-height: normal; color: var(--color-text-secondary); }
.how__index { flex-shrink: 0; font-family: var(--font-mono); font-size: 12px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.08em; color: var(--color-accent-text); }
</style>
