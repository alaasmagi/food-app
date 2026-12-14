<script setup lang="ts">
import { useRouter } from 'vue-router'
import Button from '../components/design-system/forms/Button.vue'
import LogoLockup from '../components/layout/LogoLockup.vue'

/** Public privacy policy and terms of use, linked from the landing page footer. */
const router = useRouter()
</script>

<template>
  <div class="privacy">
    <header class="privacy__bar">
      <RouterLink to="/" class="privacy__brand" aria-label="FoodRoulette home"><LogoLockup size="sm" /></RouterLink>
      <Button variant="ghost" icon="arrow-left" @click="router.push('/')">Back to home</Button>
    </header>

    <main class="privacy__content">
      <div class="privacy__intro">
        <p class="privacy__eyebrow">LAST UPDATED 11 DECEMBER 2026</p>
        <h1 class="privacy__title">Privacy &amp; Terms</h1>
        <p class="privacy__lead">
          FoodRoulette is a small, free side project from alaasmagi.dev. This page explains what data the app keeps
          about you, why, and the few rules that come with using it.
        </p>
      </div>

      <section class="privacy__section">
        <h2 class="privacy__heading">What we store</h2>
        <ul class="privacy__list">
          <li><strong>Your account</strong>: name, username, email address and language, taken from the account you sign in with.</li>
          <li><strong>Your places</strong>: the name and description you give a place, and its map location and search radius if you set one.</li>
          <li><strong>Favourites</strong>: the restaurants you save, your rating and an optional note.</li>
          <li><strong>Wheels</strong>: each wheel's name, its restaurants and whether it is shared.</li>
          <li><strong>Notification settings</strong>: whether you want the daily lunch email and which place it is for.</li>
        </ul>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">How we use it</h2>
        <p class="privacy__text">
          Only to run FoodRoulette: to show restaurants and lunch offers around your places, keep your favourites and
          wheels, and send the daily recommendation email if you turned it on. We don't sell your data, show ads or use
          analytics trackers.
        </p>
        <p class="privacy__text">
          If you let the map use your location, it is used to centre the map and look up restaurants in the visible area.
          It is not saved to your account.
        </p>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">Shared wheels</h2>
        <p class="privacy__text">
          When you share a wheel, anyone with its link can see the wheel's name and its restaurants, without signing in.
          Stop sharing the wheel to make the link stop working.
        </p>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">Services we rely on</h2>
        <ul class="privacy__list">
          <li>Sign-in is handled by our own Keycloak account service.</li>
          <li>The web app is hosted on Vercel.</li>
          <li>Map tiles come from Stadia Maps and fonts from Google Fonts, so those services see your IP address when they load.</li>
          <li>Errors are sent to our error tracker so we can fix them. A report can include technical details about the request.</li>
        </ul>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">Cookies and local storage</h2>
        <p class="privacy__text">
          The sign-in service uses cookies to keep you signed in. Your browser also remembers your light or dark theme
          choice. Nothing else is stored in your browser.
        </p>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">Your rights</h2>
        <p class="privacy__text">
          You can ask to see, correct or delete your data at any time. You can turn off the daily email in Settings
          whenever you like. For anything else, get in touch through
          <a href="https://alaasmagi.dev" target="_blank" rel="noopener" class="privacy__link">alaasmagi.dev</a>.
        </p>
      </section>

      <section class="privacy__section">
        <h2 class="privacy__heading">Terms of use</h2>
        <ul class="privacy__list">
          <li>FoodRoulette is free and provided as is, without any guarantee that it is always available.</li>
          <li>
            Lunch offers, prices and opening hours are collected from restaurants' public sources and can be out of date
            or wrong. Check with the restaurant if it matters.
          </li>
          <li>You are responsible for what you put in wheels you share. Don't use the app to harass anyone or to overload it.</li>
          <li>We may change or end the service, and update this page. The date at the top shows the latest version.</li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.privacy { min-height: 100vh; box-sizing: border-box; background: var(--color-bg-canvas); color: var(--color-text-primary); }
.privacy__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: var(--space-4) var(--space-6); }
.privacy__brand { display: flex; align-items: center; text-decoration: none; }
.privacy__content { display: flex; flex-direction: column; gap: var(--space-10); max-width: 720px; margin: 0 auto; padding: var(--space-10) var(--space-5) var(--space-24); }
.privacy__intro { display: flex; flex-direction: column; gap: var(--space-4); }
.privacy__eyebrow { margin: 0; font-family: var(--font-mono); font-size: 12px; line-height: 16px; font-weight: var(--weight-medium); letter-spacing: 0.08em; color: var(--color-accent-text); }
.privacy__title { margin: 0; font-size: 36px; line-height: 44px; font-weight: var(--weight-bold); letter-spacing: -0.015em; }
.privacy__lead { margin: 0; font-size: 18px; line-height: 28px; color: var(--color-text-secondary); }
.privacy__section { display: flex; flex-direction: column; gap: var(--space-3); padding-top: var(--space-6); border-top: var(--border-thin) solid var(--color-border-subtle); }
.privacy__heading { margin: 0; font-size: 22px; line-height: 28px; font-weight: var(--weight-semibold); }
.privacy__text { margin: 0; font-size: 16px; line-height: 24px; color: var(--color-text-secondary); }
.privacy__list { display: flex; flex-direction: column; gap: var(--space-2); margin: 0; padding-left: var(--space-5); font-size: 16px; line-height: 24px; color: var(--color-text-secondary); }
.privacy__list strong { font-weight: var(--weight-semibold); color: var(--color-text-primary); }
.privacy__link { color: var(--color-accent-text); }
.privacy__link:focus-visible { outline: var(--border-thick) solid var(--color-focus-ring); outline-offset: 2px; border-radius: var(--radius-xs); }
@media (max-width: 599px) {
  .privacy__bar { padding-inline: var(--space-4); }
  .privacy__title { font-size: 28px; line-height: 34px; }
  .privacy__heading { font-size: 18px; line-height: 24px; }
}
</style>
