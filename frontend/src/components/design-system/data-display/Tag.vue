<script setup lang="ts">
import Icon from '../Icon.vue'

// Ported from the design system's Tag.d.ts. React onRemove -> `removable` prop + `remove` emit.
withDefaults(
  defineProps<{
    selected?: boolean
    removable?: boolean
  }>(),
  {
    selected: false,
    removable: false,
  },
)

const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="ds-tag" :class="{ 'ds-tag--selected': selected }">
    <slot />
    <button
      v-if="removable"
      type="button"
      class="ds-tag__remove"
      aria-label="Remove"
      @click="emit('remove')"
    >
      <Icon name="x" :size="11" />
    </button>
  </span>
</template>

<style scoped>
.ds-tag { display: inline-flex; align-items: center; gap: var(--space-1-5); padding: var(--space-1) var(--space-3); border: var(--border-thin) solid var(--color-border-default); border-radius: var(--radius-full); background: var(--color-bg-sunken); color: var(--color-text-primary); font-family: var(--font-body); font-size: 12px; line-height: 16px; font-weight: var(--weight-medium); letter-spacing: 0.005em; white-space: nowrap; }
.ds-tag--selected { background: var(--color-accent-subtle); border-color: var(--color-accent-border); color: var(--color-accent-text); }
.ds-tag__remove { display: inline-flex; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
</style>
