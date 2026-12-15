/** Dark-only theme tokens for the mobile app (alaasmagi design system, Theme / Dark). */

const neutral = {
  neutral0: '#0D0E11',
  neutral1: '#141619',
  neutral2: '#1C1E21',
  neutral3: '#26282B',
  neutral4: '#3E4043',
  neutral5: '#525457',
  neutral6: '#717376',
  neutral7: '#9FA2A5',
  neutral8: '#D2D4D8',
  neutral9: '#F7FAFE',
} as const;

// FoodRoulette accent — the only place the project accent is set (Figma "Brand · FoodRoulette", dark solid = 400).
const roulette = {
  roulette50: '#F1F8EF',
  roulette100: '#E0F0DC',
  roulette200: '#C3E2BD',
  roulette300: '#9DCF95',
  roulette400: '#73B96A',
  roulette500: '#58A04F',
  roulette600: '#43843B',
  roulette700: '#376A31',
  roulette800: '#2E552A',
  roulette900: '#274725',
  roulette950: '#122711',
} as const;

const accent = {
  accent9: roulette.roulette300,
  accent7: roulette.roulette400,
  accent6: roulette.roulette300,
  accent5: roulette.roulette500,
  accent3: roulette.roulette700,
  accent2: roulette.roulette950,
} as const;

const gold = {
  gold9: '#DBB242',
  gold7: '#C39806',
  gold6: '#AF8600',
  gold3: '#483500',
  gold2: '#2E2202',
} as const;

const status = {
  success7: '#82D79A',
  success3: '#032811',
  warning7: '#F2B366',
  warning3: '#301B00',
  danger7: '#FFA59E',
  danger3: '#381311',
} as const;

const data = {
  price7: '#FFD166',
} as const;

export const colors = {
  ...neutral,
  ...roulette,
  ...accent,
  ...gold,
  ...status,
  ...data,

  surfaceApp: neutral.neutral0,
  surfaceRaised: neutral.neutral1,
  surfaceCard: neutral.neutral1,
  surfaceHover: neutral.neutral2,
  surfaceSunken: '#07080B',
  surfaceOverlay: 'rgba(0, 0, 0, 0.64)',

  borderSubtle: neutral.neutral3,
  borderStrong: neutral.neutral5,
  borderControl: neutral.neutral6,
  borderFocus: accent.accent7,

  textPrimary: neutral.neutral9,
  textSecondary: neutral.neutral8,
  textMuted: neutral.neutral7,
  textDisabled: neutral.neutral6,
  textOnAccent: neutral.neutral0,
  textLink: accent.accent9,
  textLinkHover: roulette.roulette200,

  actionPrimary: accent.accent7,
  actionPrimaryHover: accent.accent6,
  actionPrimaryPress: accent.accent5,
  actionPrimaryText: neutral.neutral0,

  accentGold: gold.gold7,
  price: data.price7,

  // Figma v2: filled rating stars use the accent.
  rating: accent.accent7,

  // Figma v2 wheel: segments alternate roulette 800/900; the winner is roulette/400.
  wheelSegmentA: roulette.roulette800,
  wheelSegmentB: roulette.roulette900,
  wheelSegmentWinner: roulette.roulette400,
  wheelLabel: 'rgba(255, 255, 255, 0.85)',
  wheelLabelWinner: neutral.neutral0,

  statusSuccess: status.success7,
  statusSuccessBg: status.success3,
  statusWarning: status.warning7,
  statusWarningBg: status.warning3,
  statusDanger: status.danger7,
  statusDangerBg: status.danger3,
} as const;

export const fonts = {
  display: 'Figtree_500Medium',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemibold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  displayFallback: 'System',
} as const;

export const typography = {
  size: {
    '2xs': 11,
    xs: 12,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 25,
    '2xl': 31,
    '3xl': 39,
    '4xl': 49,
    '5xl': 61,
  },
  leading: {
    tight: 1.1,
    snug: 1.3,
    normal: 1.5,
    relaxed: 1.7,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  // Tracking authored in em; multiply by font size to get RN letterSpacing px.
  tracking: {
    tight: -0.02,
    normal: 0,
    wide: 0.04,
    widest: 0.12,
  },
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radius = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

export const borderWidth = {
  thin: 1,
  thick: 1.5,
} as const;

export const motion = {
  durationFast: 150,
  durationNormal: 200,
  durationSlow: 300,
} as const;

export const theme = {
  colors,
  fonts,
  typography,
  spacing,
  radius,
  borderWidth,
  motion,
} as const;

export type Theme = typeof theme;
