<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useTheme } from '../composables/useTheme'
import Button from '../components/design-system/forms/Button.vue'
import Switch from '../components/design-system/forms/Switch.vue'
import Tag from '../components/design-system/data-display/Tag.vue'
import Icon, { type IconName } from '../components/design-system/Icon.vue'
import LogoLockup from '../components/layout/LogoLockup.vue'
import mark from '../assets/brand/mark.svg'

/** Figma v2 "Landing": the signed-out index page. All content is illustrative and static. */
const auth = useAuthStore()
const { theme, setTheme } = useTheme()
const dark = computed({
  get: () => theme.value === 'dark',
  set: (value: boolean) => setTheme(value ? 'dark' : 'light'),
})

const WHEEL_CX = 200
const WHEEL_CY = 215
const WHEEL_R = 197.5
const LABEL_R = 120

function point(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180
  return [WHEEL_CX + radius * Math.sin(rad), WHEEL_CY - radius * Math.cos(rad)]
}

// Clockwise from the top pointer; the winner sits under it.
const wheel = [
  { label: 'Vapiano Solar…', fill: 'var(--roulette-400)', winner: true },
  { label: 'Rataskaevu 16', fill: 'var(--roulette-100)', winner: false },
  { label: 'Kohvik Must P…', fill: 'var(--roulette-200)', winner: false },
  { label: 'Hesburger Viru', fill: 'var(--roulette-100)', winner: false },
  { label: 'F-hoone', fill: 'var(--roulette-100)', winner: false },
  { label: 'Lendav Taldrik', fill: 'var(--roulette-200)', winner: false },
].map((seg, i) => {
  const mid = i * 60
  const [x1, y1] = point(mid - 30, WHEEL_R)
  const [x2, y2] = point(mid + 30, WHEEL_R)
  const [lx, ly] = point(mid, LABEL_R)
  // Labels run along the radius; the left half is flipped so no label reads upside down.
  const rotate = mid > 180 ? mid - 270 : mid - 90
  return {
    ...seg,
    path: `M ${WHEEL_CX} ${WHEEL_CY} L ${x1} ${y1} A ${WHEEL_R} ${WHEEL_R} 0 0 1 ${x2} ${y2} Z`,
    labelTransform: `translate(${lx} ${ly}) rotate(${rotate})`,
  }
})

const marquee = [
  'F-HOONE',
  'LENDAV TALDRIK',
  'VAPIANO SOLARIS',
  'RATASKAEVU 16',
  'KOHVIK MUST PUUDEL',
  'HESBURGER VIRU',
  'F-HOONE',
  'LENDAV TALDRIK',
]

const stats = [
  { value: '38', label: 'OFFERS TODAY' },
  { value: '11:00–15:00', label: 'LUNCH WINDOW' },
  { value: '6.90 €', label: 'AVG PRICE' },
]

const steps: { number: string; icon: IconName; title: string; body: string }[] = [
  {
    number: '01',
    icon: 'map-pin',
    title: 'Save your places',
    body: 'Add Work, Home or anywhere you eat. FoodRoulette finds the restaurants around each one.',
  },
  {
    number: '02',
    icon: 'utensils',
    title: "See today's offers",
    body: 'Lunch menus, prices and opening hours for every place nearby, refreshed every morning.',
  },
  {
    number: '03',
    icon: 'pie-chart',
    title: 'Spin the wheel',
    body: "Build a wheel from your picks, spin it, and leave yesterday's winner out of the next round.",
  },
]

const offers = [
  { name: 'Chicken curry with jasmine rice', price: '6.90 EUR' },
  { name: 'Beetroot soup with sour cream', price: '4.50 EUR' },
  { name: 'Falafel bowl with tahini', price: '7.20 EUR' },
]

const offerBullets = [
  'Filter by fast food, rating or distance',
  "Map view for when you're somewhere new",
  'Rate places and keep your favourites',
]

const wheelBullets = [
  'Shareable link for every wheel',
  "Leave out last time's winner",
  'Wheels from Work, Home or a custom list',
]

const wheelCards = [
  { name: 'Lunch picks', meta: '6 RESTAURANTS · WORK', users: 5, active: true },
  { name: 'Near the office', meta: '9 RESTAURANTS · WORK', users: 3, active: false },
  { name: 'Friday treats', meta: '4 RESTAURANTS · CUSTOM', users: 2, active: false },
]

function scrollToHowItWorks(): void {
  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <div class="landing">
    <header class="landing__nav">
      <RouterLink to="/" class="landing__nav-logo" aria-label="FoodRoulette"><LogoLockup /></RouterLink>
      <nav class="landing__nav-links" aria-label="Sections">
        <a href="#how-it-works">How it works</a>
        <a href="#offers">Offers</a>
        <a href="#shared-wheels">Shared wheels</a>
      </nav>
      <div class="landing__nav-actions">
        <Switch v-model="dark" label="Dark mode" class="landing__nav-theme" />
        <Button variant="ghost" class="landing__nav-button" @click="auth.login('/')">Sign in</Button>
        <Button variant="primary" class="landing__nav-button" @click="auth.login('/')">Get started</Button>
      </div>
    </header>

    <main>
      <section class="landing__hero">
        <div class="landing__hero-copy">
          <p class="landing__eyebrow"><span class="landing__eyebrow-dot" aria-hidden="true" />LUNCH IN TALLINN, DECIDED</p>
          <h1 class="landing__title">Stop arguing<br />about lunch.<br /><span class="landing__title-accent">Spin it.</span></h1>
          <p class="landing__lead">
            FoodRoulette pulls today's lunch offers from the places you eat around, then lets a wheel pick for you — or for the whole team.
          </p>
          <div class="landing__ctas">
            <Button variant="primary" size="lg" icon="arrow-right" class="landing__cta-button" @click="auth.login('/wheel')">
              Spin your first wheel
            </Button>
            <Button variant="secondary" size="lg" class="landing__cta-button" @click="scrollToHowItWorks">See how it works</Button>
          </div>
          <dl class="landing__stats">
            <div v-for="stat in stats" :key="stat.label" class="landing__stat">
              <dt class="landing__stat-label">{{ stat.label }}</dt>
              <dd class="landing__stat-value">{{ stat.value }}</dd>
            </div>
          </dl>
        </div>

        <div class="landing__visual" aria-hidden="true">
          <img :src="mark" alt="" class="landing__visual-mark" />
          <svg class="landing__wheel" viewBox="0 0 400 415">
            <clipPath id="landing-wheel-clip"><circle :cx="WHEEL_CX" :cy="WHEEL_CY" :r="WHEEL_R" /></clipPath>
            <g clip-path="url(#landing-wheel-clip)">
              <path v-for="seg in wheel" :key="seg.label" :d="seg.path" :fill="seg.fill" class="landing__wheel-seg" />
            </g>
            <text
              v-for="seg in wheel"
              :key="`${seg.label}-label`"
              :transform="seg.labelTransform"
              class="landing__wheel-label"
              :class="{ 'landing__wheel-label--winner': seg.winner }"
              text-anchor="middle"
              dominant-baseline="central"
            >{{ seg.label }}</text>
            <circle :cx="WHEEL_CX" :cy="WHEEL_CY" r="196.25" class="landing__wheel-rim" />
            <circle :cx="WHEEL_CX" :cy="WHEEL_CY" r="19.0625" class="landing__wheel-hub" />
            <circle :cx="WHEEL_CX" :cy="WHEEL_CY" r="7" class="landing__wheel-hub-dot" />
            <path d="M185 0H215L200 27.5Z" class="landing__wheel-pointer" />
          </svg>
          <div class="landing__winner">
            <Tag selected>Winner</Tag>
            <p class="landing__winner-name">Vapiano Solaris</p>
            <p class="landing__winner-meta">PENNE ARRABBIATA · 7.50 EUR · 900 m</p>
          </div>
        </div>
      </section>

      <div class="landing__marquee" aria-hidden="true">
        <template v-for="(name, i) in marquee" :key="i">
          <span class="landing__marquee-name">{{ name }}</span>
          <span class="landing__marquee-star">✦</span>
        </template>
      </div>

      <section id="how-it-works" class="landing__how">
        <div class="landing__how-header">
          <p class="landing__eyebrow">01 / HOW IT WORKS</p>
          <h2 class="landing__how-title">Three steps from<br />hungry to fed.</h2>
        </div>
        <ol class="landing__steps">
          <li v-for="step in steps" :key="step.number" class="landing__step">
            <div class="landing__step-top">
              <span class="landing__step-number">{{ step.number }}</span>
              <span class="landing__step-icon"><Icon :name="step.icon" :size="24" /></span>
            </div>
            <span class="landing__step-spacer" />
            <h3 class="landing__step-title">{{ step.title }}</h3>
            <p class="landing__step-body">{{ step.body }}</p>
          </li>
        </ol>
      </section>

      <section id="offers" class="landing__feature">
        <div class="landing__feature-copy">
          <p class="landing__eyebrow">02 / TODAY'S OFFERS</p>
          <h2 class="landing__feature-title">Every lunch menu around you, in one list.</h2>
          <p class="landing__feature-body">
            No more opening six tabs at 11:45. Menus, prices and opening hours from the places you actually go to — sorted by distance.
          </p>
          <ul class="landing__bullets">
            <li v-for="bullet in offerBullets" :key="bullet" class="landing__bullet">
              <span class="landing__bullet-check"><Icon name="check" :size="14" /></span>{{ bullet }}
            </li>
          </ul>
        </div>
        <div class="landing__feature-visual landing__feature-visual--first" aria-hidden="true">
          <div class="landing__offer-card">
            <div class="landing__offer-header">
              <p class="landing__offer-name">F-hoone <span class="landing__offer-city">Tallinn</span></p>
              <div class="landing__offer-meta">
                <span class="landing__offer-stars">
                  <Icon v-for="n in 4" :key="n" name="star" :size="16" class="landing__offer-star" />
                </span>
                <span>350 m</span>
              </div>
            </div>
            <p class="landing__offer-hours">TODAY 11:00–15:00</p>
            <div v-for="offer in offers" :key="offer.name" class="landing__offer-row">
              <span class="landing__offer-dish">{{ offer.name }}</span>
              <span class="landing__offer-price">{{ offer.price }}</span>
            </div>
            <div class="landing__offer-tags">
              <Tag selected>Offers today</Tag>
              <Tag>Rated 4★+</Tag>
              <Tag>Paid parking</Tag>
            </div>
          </div>
        </div>
      </section>

      <section id="shared-wheels" class="landing__feature">
        <div class="landing__feature-copy">
          <p class="landing__eyebrow">03 / SHARED WHEELS</p>
          <h2 class="landing__feature-title">Let the team spin.<br />Nobody to blame.</h2>
          <p class="landing__feature-body">
            Send one link. Everyone sees the same wheel and the same winner — no account needed to watch it land.
          </p>
          <ul class="landing__bullets">
            <li v-for="bullet in wheelBullets" :key="bullet" class="landing__bullet">
              <span class="landing__bullet-check"><Icon name="check" :size="14" /></span>{{ bullet }}
            </li>
          </ul>
        </div>
        <div class="landing__feature-visual" aria-hidden="true">
          <div class="landing__wheel-stack">
            <div class="landing__share-link">
              <Icon name="link" :size="18" class="landing__share-link-icon" />
              <span class="landing__share-link-url landing__share-link-url--full">foodroulette.app/w/lunch-picks</span>
              <span class="landing__share-link-url landing__share-link-url--short">…/w/lunch-picks</span>
              <span class="landing__share-link-copy">Copy link</span>
            </div>
            <div
              v-for="card in wheelCards"
              :key="card.name"
              class="landing__wheel-card"
              :class="{ 'landing__wheel-card--active': card.active }"
            >
              <img :src="mark" alt="" class="landing__wheel-card-mark" />
              <div class="landing__wheel-card-text">
                <span class="landing__wheel-card-name">{{ card.name }}</span>
                <span class="landing__wheel-card-meta">{{ card.meta }}</span>
              </div>
              <span class="landing__wheel-card-users"><Icon name="users" :size="16" />{{ card.users }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="landing__cta">
        <div class="landing__band">
          <img :src="mark" alt="" class="landing__band-mark" />
          <p class="landing__band-eyebrow">READY WHEN YOU ARE</p>
          <h2 class="landing__band-title">Lunch is in two hours.<br />Decide in two seconds.</h2>
          <div class="landing__band-actions">
            <Button variant="primary" size="lg" icon="arrow-right" @click="auth.login('/')">Get started — it's free</Button>
            <p class="landing__band-note">SIGN IN WITH YOUR ACCOUNT · NO SETUP</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="landing__footer">
      <span class="landing__footer-logo"><LogoLockup /></span>
      <p class="landing__footer-copy">© 2026 FOODROULETTE · MADE IN TALLINN</p>
      <nav class="landing__footer-links" aria-label="Legal">
        <RouterLink to="/privacy">Privacy &amp; Terms</RouterLink>
        <a href="https://alaasmagi.dev" target="_blank" rel="noopener">alaasmagi.dev</a>
      </nav>
    </footer>
  </div>
</template>

<style scoped>
/* Figma v2 "Landing / Mobile" is the base; "Landing / Desktop" applies from 1280px. Content is centred
   in a 640px column below that and in a 1200px column on desktop. */
.landing { --landing-gutter: max(var(--space-5), calc((100% - 640px) / 2)); min-height: 100vh; background: var(--color-bg-canvas); color: var(--color-text-primary); }
.landing a { color: inherit; text-decoration: none; }
.landing a:hover { color: var(--color-text-primary); }
.landing a:focus-visible { outline: var(--border-thick) solid var(--color-focus-ring); outline-offset: 2px; border-radius: var(--radius-xs); }

/* Nav */
.landing__nav { display: flex; align-items: center; justify-content: space-between; padding: var(--space-4) var(--landing-gutter); }
.landing__nav-logo { display: inline-flex; zoom: 0.75; }
.landing__nav-links, .landing__nav-actions .landing__nav-button { display: none; }
.landing__nav-links { gap: var(--space-10); font-size: 15px; font-weight: var(--weight-medium); line-height: normal; color: var(--color-text-secondary); }
.landing__nav-actions { display: flex; align-items: center; gap: var(--space-2); }

/* Shared type */
.landing__eyebrow { display: flex; align-items: center; gap: var(--space-2-5); margin: 0; font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); line-height: normal; letter-spacing: 0.08em; color: var(--color-accent-text); }
.landing__eyebrow-dot { width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-accent-solid); }

/* Hero */
.landing__hero { display: flex; flex-direction: column; gap: var(--space-10); padding: var(--space-8) var(--landing-gutter) 56px; }
.landing__hero-copy { display: flex; flex-direction: column; gap: var(--space-5); }
.landing__title { margin: 0; font-family: var(--font-display); font-size: 52px; line-height: 0.94; font-weight: var(--weight-bold); letter-spacing: -0.04em; }
.landing__title-accent { color: var(--color-accent-solid); }
.landing__lead { margin: 0; font-size: 17px; line-height: 1.5; color: var(--color-text-secondary); }
.landing__ctas { display: flex; flex-direction: column; gap: var(--space-3); }
.landing__cta-button { width: 100%; }
.landing__stats { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-5); margin: 0; padding-top: var(--space-2); }
.landing__stat { display: flex; flex-direction: column; gap: var(--space-0-5); }
.landing__stat-value { margin: 0; font-family: var(--font-mono); font-size: 18px; font-weight: var(--weight-medium); line-height: normal; }
.landing__stat-label { order: 1; font-family: var(--font-mono); font-size: 11px; line-height: normal; letter-spacing: 0.08em; color: var(--color-text-muted); }

/* Hero visual: an always-dark panel in both themes */
.landing__visual { position: relative; flex-shrink: 0; width: 100%; height: 420px; box-sizing: border-box; overflow: hidden; border: var(--border-thin) solid transparent; border-radius: 28px; background: var(--neutral-900); }
.landing__visual-mark { position: absolute; left: 110px; top: -196px; width: 560px; height: 560px; opacity: 0.08; }
.landing__wheel { position: absolute; left: 50%; top: 28px; width: 290px; transform: translateX(-50%); overflow: visible; }
.landing__wheel-seg { stroke: var(--color-bg-canvas); stroke-width: 5; }
.landing__wheel-label { fill: var(--neutral-950); opacity: 0.8; font-family: var(--font-body); font-size: 15px; font-weight: var(--weight-medium); letter-spacing: 0.005em; }
.landing__wheel-label--winner { opacity: 1; }
.landing__wheel-rim { fill: none; stroke: var(--color-border-default); stroke-width: 2.5; }
.landing__wheel-hub { fill: var(--color-bg-raised); stroke: var(--color-border-strong); stroke-width: 1.875; }
.landing__wheel-hub-dot { fill: var(--color-accent-solid); }
.landing__wheel-pointer { fill: var(--color-text-primary); stroke: var(--color-bg-canvas); stroke-width: 2.5; }
.landing__winner { position: absolute; left: var(--space-4); top: 295px; display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-1-5); padding: var(--space-4) var(--space-5); border-radius: var(--radius-xl); background: var(--color-bg-surface); box-shadow: var(--shadow-lg); }
.landing__winner-name { margin: 0; font-size: 20px; font-weight: var(--weight-semibold); line-height: normal; white-space: nowrap; }
.landing__winner-meta { margin: 0; font-family: var(--font-mono); font-size: 11px; line-height: normal; letter-spacing: 0.04em; color: var(--color-text-secondary); white-space: nowrap; }

/* Marquee */
.landing__marquee { display: flex; align-items: center; gap: var(--space-4); overflow: hidden; padding: 14px 0 14px var(--landing-gutter); background: var(--color-accent-solid); color: var(--color-text-on-accent); white-space: nowrap; line-height: normal; }
.landing__marquee-name { flex-shrink: 0; font-family: var(--font-mono); font-size: 14px; font-weight: var(--weight-medium); letter-spacing: 0.06em; }
.landing__marquee-star { flex-shrink: 0; font-size: 12px; }

/* How it works */
.landing__how { display: flex; flex-direction: column; gap: 28px; padding: var(--space-16) var(--landing-gutter); scroll-margin-top: var(--space-4); }
.landing__how-header { display: flex; flex-direction: column; gap: var(--space-4); }
.landing__how-title { margin: 0; font-family: var(--font-display); font-size: 36px; line-height: 1; font-weight: var(--weight-bold); letter-spacing: -0.03em; }
.landing__steps { display: flex; flex-direction: column; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.landing__step { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-6); border: var(--border-thin) solid var(--color-border-subtle); border-radius: 24px; background: var(--color-bg-surface); }
.landing__step-top { display: flex; align-items: center; justify-content: space-between; }
.landing__step-number { font-family: var(--font-mono); font-size: 40px; font-weight: var(--weight-medium); line-height: normal; letter-spacing: -0.02em; color: var(--color-accent-solid); }
.landing__step-icon { display: flex; padding: var(--space-3); border-radius: var(--radius-full); background: var(--color-accent-subtle); color: var(--color-accent-text); }
.landing__step-spacer { height: var(--space-2); }
.landing__step-title { margin: 0; font-size: 20px; font-weight: var(--weight-semibold); line-height: normal; }
.landing__step-body { margin: 0; font-size: 16px; line-height: 1.5; color: var(--color-text-secondary); }

/* Feature sections (Offers, Shared wheels) */
.landing__feature { display: flex; flex-direction: column; gap: var(--space-8); padding: 0 var(--landing-gutter) var(--space-16); scroll-margin-top: var(--space-16); }
.landing__feature-copy { display: flex; flex-direction: column; gap: var(--space-5); }
.landing__feature-title { margin: 0; font-family: var(--font-display); font-size: 32px; line-height: 1.02; font-weight: var(--weight-bold); letter-spacing: -0.03em; }
.landing__feature-body { margin: 0; font-size: 16px; line-height: 1.55; color: var(--color-text-secondary); }
.landing__bullets { display: flex; flex-direction: column; gap: var(--space-3); margin: 0; padding: var(--space-2) 0 0; list-style: none; }
.landing__bullet { display: flex; align-items: center; gap: var(--space-3); font-size: 16px; font-weight: var(--weight-medium); line-height: normal; }
.landing__bullet-check { display: flex; flex-shrink: 0; padding: var(--space-1); border-radius: var(--radius-full); background: var(--color-accent-solid); color: var(--color-text-on-accent); }

/* Offer card */
.landing__offer-card { display: flex; flex-direction: column; gap: 14px; padding: var(--space-6); border: var(--border-thin) solid var(--color-border-subtle); border-radius: 28px; background: var(--color-bg-surface); box-shadow: var(--shadow-lg); }
.landing__offer-header { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
.landing__offer-name { display: flex; align-items: baseline; gap: var(--space-2); margin: 0; font-size: 20px; font-weight: var(--weight-semibold); line-height: normal; white-space: nowrap; }
.landing__offer-city { font-size: 14px; font-weight: var(--weight-regular); color: var(--color-text-muted); }
.landing__offer-meta { display: flex; align-items: center; gap: var(--space-2); font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); line-height: normal; color: var(--color-text-secondary); white-space: nowrap; }
.landing__offer-stars { display: none; gap: var(--space-1); color: var(--color-accent-solid); }
.landing__offer-star { fill: currentColor; }
.landing__offer-hours { margin: 0; font-family: var(--font-mono); font-size: 12px; font-weight: var(--weight-medium); line-height: normal; letter-spacing: 0.06em; color: var(--color-accent-text); }
.landing__offer-row { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) 0; border-top: var(--border-thin) solid var(--color-border-subtle); line-height: normal; }
.landing__offer-dish { font-size: 15px; }
.landing__offer-price { flex-shrink: 0; font-family: var(--font-mono); font-size: 14px; font-weight: var(--weight-medium); }
.landing__offer-tags { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-top: var(--space-1); }

/* Wheel stack */
.landing__wheel-stack { display: flex; flex-direction: column; gap: var(--space-3); }
.landing__share-link { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5); border: var(--border-thin) solid transparent; border-radius: var(--radius-full); background: var(--neutral-900); }
.landing__share-link-icon { color: var(--roulette-400); }
.landing__share-link-url { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); line-height: normal; color: var(--neutral-100); }
.landing__share-link-url--full { display: none; }
.landing__share-link-copy { flex-shrink: 0; padding: var(--space-2) var(--space-4); border-radius: var(--radius-full); background: var(--roulette-400); color: var(--neutral-900); font-size: 13px; font-weight: var(--weight-semibold); line-height: normal; }
.landing__wheel-card { display: flex; align-items: center; gap: var(--space-4); padding: 18px var(--space-5); border: var(--border-thin) solid var(--color-border-subtle); border-radius: var(--radius-xl); background: var(--color-bg-surface); }
.landing__wheel-card--active { border: var(--border-thick) solid var(--color-accent-border); background: var(--color-accent-subtle); }
.landing__wheel-card-mark { flex-shrink: 0; width: 36px; height: 36px; }
.landing__wheel-card-text { display: flex; flex: 1; flex-direction: column; gap: var(--space-0-5); min-width: 0; line-height: normal; white-space: nowrap; }
.landing__wheel-card-name { font-size: 17px; font-weight: var(--weight-semibold); }
.landing__wheel-card-meta { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.04em; color: var(--color-text-muted); }
.landing__wheel-card-users { display: flex; align-items: center; gap: var(--space-1-5); font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); line-height: normal; color: var(--color-text-secondary); }

/* Closing CTA band: always dark, so its button uses the dark-theme accent pairing in both themes. */
.landing__cta { padding: 0 calc(var(--landing-gutter) - var(--space-2)) var(--space-12); }
.landing__band {
  --color-accent-solid: var(--roulette-400);
  --color-accent-solid-hover: var(--roulette-300);
  --color-text-on-accent: var(--neutral-950);
  position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-5); overflow: hidden;
  padding: var(--space-12) var(--space-6); border: var(--border-thin) solid transparent; border-radius: 28px; background: var(--neutral-900);
}
.landing__band-mark { position: absolute; right: -136.8px; top: 82px; width: 360px; height: 360px; opacity: 0.14; }
.landing__band-eyebrow { position: relative; margin: 0; font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); line-height: normal; letter-spacing: 0.08em; color: var(--roulette-400); }
.landing__band-title { position: relative; margin: 0; font-family: var(--font-display); font-size: 34px; line-height: 1; font-weight: var(--weight-bold); letter-spacing: -0.03em; color: var(--neutral-100); }
.landing__band-actions { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-4); }
.landing__band-note { margin: 0; font-family: var(--font-mono); font-size: 11px; line-height: normal; letter-spacing: 0.08em; color: var(--neutral-400); }

/* Footer */
.landing__footer { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-4); padding: var(--space-6) var(--landing-gutter) var(--space-8); border-top: var(--border-thin) solid var(--color-border-subtle); }
.landing__footer-logo { display: inline-flex; zoom: 0.7; }
.landing__footer-copy { margin: 0; font-family: var(--font-mono); font-size: 11px; line-height: normal; letter-spacing: 0.08em; color: var(--color-text-muted); }
.landing__footer-links { display: flex; gap: var(--space-6); font-size: 14px; line-height: normal; color: var(--color-text-secondary); }

/* Dark theme: the always-dark panels get an outline so they don't melt into the canvas. */
:root[data-theme='dark'] .landing__visual,
:root[data-theme='dark'] .landing__share-link,
:root[data-theme='dark'] .landing__band { border-color: var(--color-border-default); }

@media (min-width: 1280px) {
  .landing { --landing-gutter: max(var(--space-10), calc((100% - 1200px) / 2)); }

  .landing__nav { padding-block: var(--space-6); }
  .landing__nav-logo { zoom: 0.9; }
  .landing__nav-links { display: flex; }
  .landing__nav-actions .landing__nav-button { display: inline-flex; }
  .landing__nav-theme { margin-right: var(--space-2); }

  .landing__hero { flex-direction: row; align-items: center; gap: var(--space-16); padding: 72px var(--landing-gutter) 112px; }
  .landing__hero-copy { flex: 0 1 620px; min-width: 0; gap: 28px; }
  .landing__title { font-size: 96px; }
  .landing__lead { font-size: 20px; }
  .landing__ctas { flex-direction: row; }
  .landing__cta-button { width: auto; }
  .landing__stats { gap: var(--space-8); }
  .landing__stat-value { font-size: 22px; }
  .landing__visual { width: 516px; height: 560px; border-radius: 36px; }
  .landing__visual-mark { left: 174px; top: -266px; width: 760px; height: 760px; }
  .landing__wheel { left: 58px; top: 40px; width: 400px; transform: none; }
  .landing__winner { left: 36px; top: 415px; }

  .landing__marquee { gap: 28px; padding-block: 22px; }
  .landing__marquee-name { font-size: 18px; }
  .landing__marquee-star { font-size: 16px; }

  .landing__how { gap: 56px; padding-block: 128px; }
  .landing__how-title { font-size: 64px; }
  .landing__steps { flex-direction: row; gap: var(--space-6); }
  .landing__step { flex: 1; min-width: 0; padding: var(--space-8); }
  .landing__step-number { font-size: 56px; }
  .landing__step-spacer { height: var(--space-6); }
  .landing__step-title { font-size: 24px; }

  .landing__feature { flex-direction: row; align-items: center; gap: var(--space-24); padding-bottom: 128px; }
  .landing__feature-copy, .landing__feature-visual { flex: 1; min-width: 0; }
  .landing__feature-visual--first { order: -1; }
  .landing__feature-title { font-size: 52px; }
  .landing__feature-body { font-size: 18px; }
  .landing__offer-card { padding: 36px; }
  .landing__offer-name { font-size: 24px; }
  .landing__offer-meta { gap: var(--space-1); }
  .landing__offer-stars { display: flex; margin-right: var(--space-2); }
  .landing__offer-dish { font-size: 17px; }
  .landing__offer-price { font-size: 16px; }
  .landing__share-link-url { font-size: 15px; }
  .landing__share-link-url--full { display: block; }
  .landing__share-link-url--short { display: none; }

  .landing__cta { padding: 0 var(--landing-gutter) var(--space-24); }
  .landing__band { gap: 28px; padding: var(--space-24) var(--space-20); border-radius: 40px; }
  .landing__band-mark { right: -243.2px; top: -7px; width: 640px; height: 640px; }
  .landing__band-title { font-size: 64px; }
  .landing__band-actions { flex-direction: row; align-items: center; }

  .landing__footer { flex-direction: row; align-items: center; justify-content: space-between; padding: var(--space-8) var(--landing-gutter) var(--space-12); }
}
</style>
