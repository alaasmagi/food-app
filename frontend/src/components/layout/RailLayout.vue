<script setup lang="ts">
/**
 * Figma v2 page "Body": header and content (up to 960px) beside a 360px module rail. Below 1200px it
 * stacks as header, content, rail; `railFirst` moves the rail up under the header (Figma mobile 02).
 */
defineProps<{ railFirst?: boolean }>()
</script>

<template>
  <div class="rail-layout" :class="{ 'rail-layout--rail-first': railFirst }">
    <div v-if="$slots.header" class="rail-layout__header"><slot name="header" /></div>
    <div class="rail-layout__content"><slot /></div>
    <aside class="rail-layout__rail" aria-label="Today at a glance"><slot name="rail" /></aside>
  </div>
</template>

<style scoped>
.rail-layout { display: grid; grid-template-columns: minmax(0, 960px) 360px; grid-template-rows: auto minmax(0, 1fr); justify-content: space-between; gap: var(--space-6) var(--space-10); }
.rail-layout__header { grid-area: 1 / 1; }
.rail-layout__content { grid-area: 2 / 1; display: flex; flex-direction: column; gap: var(--space-6); min-width: 0; }
/* Without a header the content starts at the top. */
.rail-layout__content:first-child { grid-row: 1 / span 2; }
.rail-layout__rail { grid-area: 1 / 2 / span 2; align-self: start; display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
.rail-layout__rail:empty { display: none; }
@media (max-width: 1199px) {
  .rail-layout { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; }
  .rail-layout__header, .rail-layout__content, .rail-layout__content:first-child, .rail-layout__rail { grid-area: auto; }
  .rail-layout--rail-first .rail-layout__rail { order: 1; }
  .rail-layout--rail-first .rail-layout__content { order: 2; }
}
</style>
