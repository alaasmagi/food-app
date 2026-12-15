<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRestaurantsStore } from '../stores/restaurants'
import { useEnvironmentsStore } from '../stores/environments'
import { useFavouritesStore } from '../stores/favourites'
import RestaurantCard from '../components/restaurant/RestaurantCard.vue'
import RestaurantMap from '../components/restaurant/RestaurantMap.vue'
import EnvironmentTabs from '../components/environment/EnvironmentTabs.vue'
import AddRestaurantsDialog from '../components/environment/AddRestaurantsDialog.vue'
import Button from '../components/design-system/forms/Button.vue'
import Input from '../components/design-system/forms/Input.vue'
import Select from '../components/design-system/forms/Select.vue'
import Tag from '../components/design-system/data-display/Tag.vue'
import Card from '../components/design-system/data-display/Card.vue'
import Icon from '../components/design-system/Icon.vue'
import Skeleton from '../components/design-system/feedback/Skeleton.vue'
import SkeletonPattern from '../components/design-system/feedback/SkeletonPattern.vue'
import PageTitle from '../components/layout/PageTitle.vue'
import RailLayout from '../components/layout/RailLayout.vue'
import TodaysPick from '../components/modules/TodaysPick.vue'
import TodayNumbers from '../components/modules/TodayNumbers.vue'
import CheapestToday from '../components/modules/CheapestToday.vue'
import YourWheels from '../components/modules/YourWheels.vue'
import HowItWorks from '../components/modules/HowItWorks.vue'
import { hasCoordinates } from '../components/restaurant/mapMarkers'
import { distanceMeters, formatDistance } from '../utils/distance'
import type { TabItem } from '../components/design-system/navigation/Tabs.vue'
import type { Bounds, Restaurant } from '../types/restaurant'
import { useEnvironmentFilteredRestaurants } from '../composables/useEnvironmentFilteredRestaurants'
import { debounce } from '../utils/debounce'
import { useMediaQuery } from '../composables/useMediaQuery'
import { useTodayStats } from '../composables/useTodayStats'
import { usePlaceScope } from '../composables/usePlaceScope'

const store = useRestaurantsStore()
const environments = useEnvironmentsStore()
const favourites = useFavouritesStore()
const {
  listLoading,
  listError,
  areaList,
  areaTruncated,
  pagedList,
  pagedTotal,
  pagedLoading,
  pagedError,
} = storeToRefs(store)

const PAGE_SIZE = 20
const listPage = ref(1)

const addOpen = ref(false)

// A plain string to match the Tabs v-model contract (see EnvironmentTabs).
const view = ref('list')
const viewTabs: TabItem[] = [
  { value: 'list', label: 'List' },
  { value: 'map', label: 'Map' },
]
const showMap = computed(() => view.value === 'map')
const showList = computed(() => view.value === 'list')
const narrow = useMediaQuery('(max-width: 959px)')

// Router is optional here: the view is also mounted on its own in unit tests.
const route = useRoute() as ReturnType<typeof useRoute> | undefined
const router = useRouter() as ReturnType<typeof useRouter> | undefined

// First run: no places yet. Tracked locally because the store keeps its loaded flag private.
const placesChecked = ref(false)
const browseAll = ref(false)
const firstRun = computed(() => placesChecked.value && !browseAll.value && environments.list.length === 0)

onMounted(() => {
  // The map and list fetch their own data; the full catalog loads only when an environment is selected.
  Promise.resolve(environments.loadEnvironments())
    .then(() => (placesChecked.value = true))
    .catch(() => {})
  environments.loadMembership()
  favourites.loadFavourites()
  focusFromQuery()
})

// "Show on map" from another page (e.g. a wheel winner) arrives as ?focus=<restaurant name>.
async function focusFromQuery(): Promise<void> {
  const name = route?.query?.focus
  if (typeof name !== 'string' || !name) return
  await store.loadRestaurants()
  const match = store.list.find((r) => r.name === name)
  if (match) focusOnMap(match)
}

// A specific environment shows its full member set, so it needs the whole catalog (no-op once cached).
const isAllView = computed(() => environments.selectedEnvironmentId === null)

watch(
  () => environments.selectedEnvironmentId,
  (envId) => {
    if (envId !== null) store.loadRestaurants()
  },
)

// "Load more" appends pages to the All list; page 1 resets it.
const allLoaded = ref<Restaurant[]>([])
watch(
  pagedList,
  (items) => {
    if (listPage.value <= 1) {
      allLoaded.value = [...items]
      return
    }
    const seen = new Set(allLoaded.value.map((r) => r.id))
    allLoaded.value = [...allLoaded.value, ...items.filter((r) => !seen.has(r.id))]
  },
  { immediate: true },
)
const listRestaurants = useEnvironmentFilteredRestaurants(allLoaded)
const mapRestaurants = useEnvironmentFilteredRestaurants(areaList)

const searchInput = ref('')
const search = ref('')
const totalPages = computed(() => Math.max(1, Math.ceil(pagedTotal.value / PAGE_SIZE)))

const commitSearch = debounce((value: string) => {
  search.value = value.trim()
  listPage.value = 1
}, 300)
watch(searchInput, (value) => commitSearch(value))

watch(
  [showList, isAllView, listPage, search],
  () => {
    if (isAllView.value && showList.value) {
      store.loadPage({ page: listPage.value, pageSize: PAGE_SIZE, search: search.value })
    }
  },
  { immediate: true },
)

function goToPage(page: number): void {
  listPage.value = Math.min(Math.max(1, page), totalPages.value)
}

const focusRestaurant = ref<Restaurant | null>(null)
function focusOnMap(restaurant: Restaurant): void {
  // A fresh object each time, so the map's watcher refocuses even on a repeat click of the same restaurant.
  focusRestaurant.value = { ...restaurant }
  view.value = 'map'
}
function selectView(next: string): void {
  focusRestaurant.value = null
  view.value = next
}

// List view only: gating the map on loading would unmount it on every fetch and cause a refetch loop.
const loading = computed(() => (isAllView.value ? pagedLoading.value : listLoading.value))
const loadError = computed(() => (isAllView.value ? pagedError.value : listError.value))

function onBoundsChange(bounds: Bounds): void {
  store.loadInBounds(bounds)
}

const selectedEnvironment = computed(() =>
  environments.list.find((environment) => environment.id === environments.selectedEnvironmentId) ??
  null,
)

const offersOnly = ref(false)
const fastFoodOnly = ref(false)
const ratedOnly = ref(false)
const sortBy = ref('name')
const chips = [
  { label: 'Offers today', on: offersOnly },
  { label: 'Fast food', on: fastFoodOnly },
  { label: 'Rated 4★+', on: ratedOnly },
]

// Distance needs a starting point: the selected place's saved location.
const origin = computed(() => {
  const env = selectedEnvironment.value
  if (!env || env.autoFillLatitude == null || env.autoFillLongitude == null) return null
  return { lat: env.autoFillLatitude, lon: env.autoFillLongitude }
})
const sortOptions = computed(() => [
  { value: 'name', label: 'Sort: Name' },
  { value: 'rating', label: 'Sort: Rating' },
  ...(origin.value ? [{ value: 'distance', label: 'Sort: Distance' }] : []),
])
watch(origin, (value) => {
  if (!value && sortBy.value === 'distance') sortBy.value = 'name'
})

function metersTo(r: Restaurant): number | null {
  if (!origin.value || !hasCoordinates(r)) return null
  return distanceMeters(origin.value.lat, origin.value.lon, r.latitude, r.longitude)
}
function distanceLabel(r: Restaurant): string | null {
  const m = metersTo(r)
  return m == null ? null : formatDistance(m)
}

const rating = (r: Restaurant) => favourites.favouriteFor(r.id)?.rating ?? 0
function passesFilters(r: Restaurant): boolean {
  return (!offersOnly.value || r.hasOffers) && (!fastFoodOnly.value || r.isFastFood) && (!ratedOnly.value || rating(r) >= 4)
}
const visibleMapRestaurants = computed(() => mapRestaurants.value.filter(passesFilters))
const visibleRestaurants = computed(() => {
  const filtered = listRestaurants.value.filter(passesFilters)
  const sorted = [...filtered]
  if (sortBy.value === 'rating') sorted.sort((a, b) => rating(b) - rating(a) || a.name.localeCompare(b.name))
  else if (sortBy.value === 'distance')
    sorted.sort((a, b) => (metersTo(a) ?? Infinity) - (metersTo(b) ?? Infinity))
  else if (!isAllView.value) sorted.sort((a, b) => a.name.localeCompare(b.name))
  return sorted
})
const filtersActive = computed(() => offersOnly.value || fastFoodOnly.value || ratedOnly.value)
const resultLabel = computed(() => {
  const n = visibleRestaurants.value.length
  const base = isAllView.value && !filtersActive.value ? pagedTotal.value || n : n
  return `${base} ${base === 1 ? 'restaurant' : 'restaurants'}${offersOnly.value ? ' with offers today' : ''}`
})

// Figma v2 eyebrows: "02 / Restaurants · All", "03 / Restaurants · <place>", "04 / Restaurants · Map", "13 / First run"; mobile drops the suffix.
const eyebrow = computed(() => {
  if (firstRun.value) return '13 / First run'
  if (view.value === 'map') return narrow.value ? '04 / Restaurants' : '04 / Restaurants · Map'
  const env = selectedEnvironment.value
  const number = env ? '03' : '02'
  return narrow.value ? `${number} / Restaurants` : `${number} / Restaurants · ${env?.name ?? 'All'}`
})

// Rail: today's numbers over what the page shows, measured from the selected place (else the first located one).
const scope = usePlaceScope()
const statsOrigin = computed(() => origin.value ?? scope.origin.value)
const { stats, lunch } = useTodayStats(
  computed(() => (showMap.value ? visibleMapRestaurants.value : visibleRestaurants.value)),
  statsOrigin,
)

function spinPlace(): void {
  if (!selectedEnvironment.value) return
  router?.push({ name: 'wheel', query: { place: selectedEnvironment.value.id } })
}
</script>

<template>
  <RailLayout class="dashboard" rail-first>
    <template #header>
      <div class="dashboard__header">
        <PageTitle :eyebrow="eyebrow">Restaurants</PageTitle>
        <Button
          variant="secondary"
          :icon="narrow ? 'settings' : undefined"
          :icon-only="narrow"
          @click="router?.push('/places')"
        >
          Manage places
        </Button>
      </div>
    </template>

    <Card v-if="firstRun" class="dashboard__first-run">
      <span class="dashboard__tile"><Icon name="map-pin" :size="24" /></span>
      <h2 class="dashboard__first-title">Where do you usually have lunch?</h2>
      <p class="dashboard__first-text">
        Add a place like Work or Home and we’ll fill it with the restaurants nearby. Then let the wheel decide.
      </p>
      <ol class="dashboard__steps">
        <li><span>1</span>Pick a location</li>
        <li><span>2</span>Choose a radius</li>
        <li><span>3</span>Spin</li>
      </ol>
      <div class="dashboard__first-actions">
        <Button variant="primary" icon="plus" @click="router?.push('/places/new')">Add your first place</Button>
        <Button variant="ghost" @click="browseAll = true">Browse all restaurants</Button>
      </div>
    </Card>

    <EnvironmentTabs v-if="!firstRun" class="dashboard__tabs" />
    <div v-if="!firstRun" class="dashboard__toolbar">
      <div class="dashboard__view-toggle" role="tablist">
        <button
          v-for="tab in viewTabs"
          :key="tab.value"
          type="button"
          role="tab"
          class="dashboard__view-btn"
          :class="{ 'dashboard__view-btn--active': view === tab.value }"
          :aria-selected="view === tab.value"
          @click="selectView(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="dashboard__toolbar-actions">
        <!-- Figma 04: on the map the filter chips sit in the toolbar. -->
        <div v-if="showMap" class="dashboard__chips" role="group" aria-label="Filters">
          <button v-for="chip in chips" :key="chip.label" type="button" class="dashboard__chip" :aria-pressed="chip.on.value" @click="chip.on.value = !chip.on.value">
            <Tag :selected="chip.on.value">{{ chip.label }}</Tag>
          </button>
        </div>
        <Button
          v-if="selectedEnvironment && showList"
          variant="secondary"
          icon="plus"
          @click="addOpen = true"
        >
          Add restaurants
        </Button>
        <Button v-if="selectedEnvironment" variant="primary" icon="pie-chart" @click="spinPlace">
          Spin {{ selectedEnvironment.name }}
        </Button>
      </div>
    </div>
    <div v-if="!firstRun" class="dashboard__content">
      <!-- Rendered independently of loading so a viewport fetch never unmounts the map. -->
      <RestaurantMap
        v-if="showMap"
        :restaurants="visibleMapRestaurants"
        :truncated="isAllView && areaTruncated"
        :auto-fit="!isAllView"
        :focus-restaurant="focusRestaurant"
        class="dashboard__map"
        @bounds-change="onBoundsChange"
      />
      <div v-if="showList" class="dashboard__list-pane">
        <div class="dashboard__filters">
          <Input
            v-if="isAllView"
            v-model="searchInput"
            icon="search"
            placeholder="Search restaurants by name or city"
            class="dashboard__search"
          />
          <div class="dashboard__chips" role="group" aria-label="Filters">
            <button v-for="chip in chips" :key="chip.label" type="button" class="dashboard__chip" :aria-pressed="chip.on.value" @click="chip.on.value = !chip.on.value">
              <Tag :selected="chip.on.value">{{ chip.label }}</Tag>
            </button>
          </div>
          <div class="dashboard__sort">
            <Select v-model="sortBy" :options="sortOptions" />
          </div>
        </div>
        <!-- Figma "Desktop / 02b Restaurants · Loading": a count stub over restaurant-card skeletons. -->
        <div v-if="loading" class="dashboard__list">
          <Skeleton :width="180" :height="10" />
          <SkeletonPattern v-for="n in 3" :key="n" pattern="restaurant-card" label="Loading restaurants" />
        </div>
        <p v-else-if="loadError" class="dashboard__status dashboard__status--error">
          Restaurants could not be loaded.
        </p>
        <p v-else-if="!listRestaurants.length" class="dashboard__status">
          <template v-if="selectedEnvironment">
            No restaurants in {{ selectedEnvironment.name }} yet — use “Add restaurants” to build it up.
          </template>
          <template v-else-if="search">No restaurants match “{{ search }}”.</template>
          <template v-else>No restaurants found.</template>
        </p>
        <p v-else-if="!visibleRestaurants.length" class="dashboard__status">
          No restaurants match these filters.
        </p>
        <template v-else>
          <p class="dashboard__count">{{ resultLabel }}</p>
          <div class="dashboard__list">
            <RestaurantCard
              v-for="restaurant in visibleRestaurants"
              :key="restaurant.id"
              :restaurant="restaurant"
              :distance="distanceLabel(restaurant)"
              @show-on-map="focusOnMap"
            />
          </div>
        </template>
        <div v-if="isAllView && listPage < totalPages && listRestaurants.length" class="dashboard__pager">
          <Button variant="secondary" :loading="pagedLoading" @click="goToPage(listPage + 1)">
            Load more restaurants
          </Button>
        </div>
      </div>
    </div>
    <AddRestaurantsDialog
      v-if="selectedEnvironment"
      :open="addOpen"
      :environment-id="selectedEnvironment.id"
      :environment-name="selectedEnvironment.name"
      @close="addOpen = false"
    />

    <template #rail>
      <HowItWorks v-if="firstRun" />
      <template v-else>
        <TodaysPick v-if="showList" :origin="statsOrigin" />
        <TodayNumbers :stats="stats" :lunch="lunch" />
        <CheapestToday v-if="!narrow && stats.cheapest.length" :stats="stats" />
        <YourWheels v-if="showMap && !narrow" />
      </template>
    </template>
  </RailLayout>
</template>

<style scoped>
/* Figma "Desktop / 02–04 Restaurants" and "13 First run". */
.dashboard__header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-4); }
.dashboard__toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
.dashboard__toolbar-actions { display: flex; flex-wrap: wrap; gap: var(--space-3); margin-left: auto; }
/* View switch = Figma Segmented control. */
.dashboard__view-toggle { display: inline-flex; gap: var(--space-1); padding: var(--space-1); border-radius: var(--radius-full); background: var(--color-bg-sunken); }
.dashboard__view-btn { padding: var(--space-2) var(--space-3); border: var(--border-thin) solid transparent; border-radius: var(--radius-sm); background: none; color: var(--color-text-secondary); font-family: var(--font-body); font-size: 14px; line-height: 20px; font-weight: var(--weight-semibold); cursor: pointer; }
.dashboard__view-btn:hover { color: var(--color-text-primary); }
.dashboard__view-btn--active { background: var(--color-bg-surface); border-color: var(--color-accent-border); color: var(--color-text-primary); box-shadow: var(--shadow-sm); }
.dashboard__content, .dashboard__list-pane { display: flex; flex-direction: column; gap: var(--space-6); }
/* The map takes the viewport height left under the header and toolbar. */
.dashboard__content, .dashboard__map { flex: 1; }
.dashboard__filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.dashboard__search { flex: 1 1 280px; }
.dashboard__chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.dashboard__chip { padding: 0; border: 0; background: none; border-radius: var(--radius-full); cursor: pointer; }
.dashboard__chip:focus-visible { outline: var(--border-thick) solid var(--color-focus-ring); outline-offset: 2px; }
.dashboard__sort { width: 200px; margin-left: auto; }
.dashboard__count { margin: 0; font-size: 14px; line-height: 20px; color: var(--color-text-muted); }
.dashboard__list { display: flex; flex-direction: column; gap: var(--space-4); }
.dashboard__status { margin: 0; padding: var(--space-8) 0; font-size: 16px; line-height: 24px; color: var(--color-text-secondary); }
.dashboard__status--error { color: var(--color-status-danger-text); }
.dashboard__pager { display: flex; justify-content: center; }
.dashboard__first-run { align-items: center; padding: var(--space-8); text-align: center; }
.dashboard__tile { display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--color-accent-subtle); color: var(--color-accent-text); }
.dashboard__first-title { margin: 0; font-size: 28px; line-height: 36px; font-weight: var(--weight-semibold); letter-spacing: -0.01em; color: var(--color-text-primary); }
.dashboard__first-text { margin: 0; max-width: 560px; font-size: 16px; line-height: 24px; color: var(--color-text-secondary); }
.dashboard__steps { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-4); margin: 0; padding: 0; list-style: none; font-size: 14px; line-height: 20px; color: var(--color-text-secondary); }
.dashboard__steps li { display: flex; align-items: center; gap: var(--space-2); }
.dashboard__steps span { padding: var(--space-0-5) var(--space-2); border: var(--border-thin) solid var(--color-accent-border); border-radius: var(--radius-sm); background: var(--color-accent-subtle); color: var(--color-accent-text); font-weight: var(--weight-semibold); }
.dashboard__first-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }
@media (max-width: 599px) {
  .dashboard__sort { width: 100%; margin-left: 0; }
}
</style>