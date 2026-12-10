<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Button from '../components/design-system/forms/Button.vue'
import LogoLockup from '../components/layout/LogoLockup.vue'
import heroMark from '../assets/brand/hero-mark.svg'

const auth = useAuthStore()
const route = useRoute()

// Only same-app absolute paths are honored; protocol-relative "//host" values would be an open redirect.
const redirectTarget = computed(() => {
  const raw = route.query.redirect
  const path = typeof raw === 'string' ? raw : null
  return path && path.startsWith('/') && !path.startsWith('//') ? path : '/'
})
</script>

<template>
  <main class="login">
    <img :src="heroMark" alt="" class="login__hero" />
    <div class="login__panel">
      <div class="login__brand"><LogoLockup /></div>
      <div class="login__copy">
        <h1 class="login__title">Sign in</h1>
        <p class="login__body">Sign in with your account to continue.</p>
      </div>
      <Button variant="primary" icon="arrow-right" full-width @click="auth.login(redirectTarget)">
        Log in
      </Button>
    </div>
  </main>
</template>

<style scoped>
/* Figma v2 "01 Sign in": themed card on an always-dark backdrop with the faint hero wheel. */
.login { position: relative; display: flex; align-items: center; justify-content: center; min-height: 100vh; box-sizing: border-box; padding: var(--space-6) var(--space-4); overflow: hidden; background: var(--neutral-950); }
.login__hero { position: absolute; left: 60.5%; top: 39%; width: 1100px; height: 1100px; pointer-events: none; }
.login__panel { position: relative; display: flex; flex-direction: column; gap: var(--space-6); width: 100%; max-width: 420px; box-sizing: border-box; padding: var(--space-8); border: var(--border-thin) solid var(--color-border-subtle); border-radius: var(--radius-xl); background: var(--color-bg-surface); }
.login__brand { display: flex; align-items: center; }
.login__copy { display: flex; flex-direction: column; gap: var(--space-2); }
.login__title { margin: 0; font-size: 28px; line-height: 36px; font-weight: var(--weight-semibold); letter-spacing: -0.01em; color: var(--color-text-primary); }
.login__body { margin: 0; font-size: 16px; line-height: 24px; color: var(--color-text-secondary); }
@media (max-width: 599px) {
  .login__hero { left: 4.4%; top: 56%; width: 620px; height: 620px; }
}
</style>
