import type { CSSProperties } from 'react'

/*
  Clarify-inspired premium marketplace system.
  Tokens are sourced directly from clarify-template.webflow.io's CSS:
  - Palette: brand #fbe57e, black #2a2928, dark-grey #63615e,
    medium-grey #96938f, light-grey #efeeec, lightest-grey #f5f4f3, white.
  - Radii: xs .5rem · sm .75rem · md 1rem · lg 1.5rem.
  - Type scale: h1 4rem / h2 2.5rem / h3 2rem at desktop, medium (500) weight,
    tight tracking (-0.03 / -0.02 / -0.015 em) — see editable-global.css.
  - Base body: 1.125rem / 1.5, container padding 1.5rem desktop, row gap 1.5rem.
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#f5f4f3',
  '--slot4-page-text': '#2a2928',
  '--slot4-panel-bg': '#efeeec',
  '--slot4-surface-bg': '#ffffff',
  '--slot4-muted-text': '#63615e',
  '--slot4-soft-muted-text': '#96938f',
  '--slot4-accent': '#2a2928',
  '--slot4-accent-fill': '#fbe57e',
  '--slot4-accent-soft': '#fef7d5',
  '--slot4-accent-strong': '#f4d64a',
  '--slot4-on-accent': '#2a2928',
  '--slot4-dark-bg': '#2a2928',
  '--slot4-dark-text': '#ffffff',
  '--slot4-media-bg': '#efeeec',
  '--slot4-cream': '#f5f4f3',
  '--slot4-warm': '#efeeec',
  '--slot4-lavender': '#ffffff',
  '--slot4-gray': '#efeeec',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#f5f4f3',
  '--editable-page-text': '#2a2928',
  '--editable-container': '1360px',
  '--editable-border': '#efeeec',
  '--editable-border-strong': '#96938f',
  '--editable-nav-bg': '#f5f4f3',
  '--editable-nav-text': '#2a2928',
  '--editable-nav-active': '#2a2928',
  '--editable-nav-active-text': '#fbe57e',
  '--editable-cta-bg': '#fbe57e',
  '--editable-cta-text': '#2a2928',
  '--editable-search-bg': '#ffffff',
  '--editable-footer-bg': '#2a2928',
  '--editable-footer-text': '#f5f4f3',
  '--editable-radius-xs': '0.5rem',
  '--editable-radius-sm': '0.75rem',
  '--editable-radius-md': '1rem',
  '--editable-radius-lg': '1.5rem',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-page-text)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-page-text)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  darkBorder: 'border-white/12',
  shadow: '',
  shadowStrong: '',
  overlay: 'bg-[linear-gradient(180deg,rgba(42,41,40,0.05),rgba(42,41,40,0.55))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    // 1.5rem container padding on desktop (matches --container-padding--desktop),
    // 1rem on tablet, 1rem on mobile.
    section: 'mx-auto w-full max-w-[var(--editable-container)] px-4 sm:px-4 lg:px-6',
    sectionY: 'py-20 sm:py-24 lg:py-28',
  },
  layout: {
    safeGrid: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center',
    rail: 'flex snap-x gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[280px] shrink-0 snap-start sm:w-[320px]',
  },
  // Note: h1/h2/h3 sizes are enforced globally via editable-global.css. These
  // classnames only exist for eyebrow/body utilities so JSX stays clean.
  type: {
    eyebrow:
      'text-[0.9375rem] font-medium uppercase tracking-[0.16em] text-[var(--slot4-muted-text)]',
    heroTitle: 'editable-display editable-display-h1',
    sectionTitle: 'editable-display',
    body: 'text-[1.125rem] leading-[1.6] font-normal',
    lead: 'text-[1.25rem] leading-[1.55] font-normal text-[var(--slot4-muted-text)]',
  },
  surface: {
    card: `rounded-[var(--editable-radius-lg)] border ${editablePalette.border} ${editablePalette.surfaceBg}`,
    soft: `rounded-[var(--editable-radius-lg)] border ${editablePalette.border} ${editablePalette.panelBg}`,
    dark: `rounded-[var(--editable-radius-lg)] ${editablePalette.darkBg} ${editablePalette.darkText}`,
  },
  // Pill buttons with color swap on hover (matches the reference's
  // .button-hover-background flip pattern).
  button: {
    primary:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-3.5 text-[0.9375rem] font-medium text-[var(--slot4-on-accent)] transition-colors duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]',
    secondary:
      'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-transparent px-7 py-3.5 text-[0.9375rem] font-medium text-[var(--slot4-page-text)] transition-colors duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)]',
    accent:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-3.5 text-[0.9375rem] font-medium text-[var(--slot4-on-accent)] transition-colors duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]',
    ghost:
      'inline-flex items-center gap-2 text-[0.9375rem] font-medium text-[var(--slot4-page-text)] transition-colors duration-300 hover:text-[var(--slot4-muted-text)]',
  },
  media: {
    frame: `relative overflow-hidden rounded-[var(--editable-radius-lg)] ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/5]',
  },
  motion: {
    lift: 'transition duration-500 hover:-translate-y-1',
    fade: 'transition duration-500 hover:opacity-80',
  },
} as const

export const aiLayoutRules = [
  'Update palette + fonts in editableRootStyle first; every page consumes those CSS variables.',
  'Never hardcode heading sizes in JSX — the reference type scale is enforced on h1/h2/h3 via editable-global.css.',
  'Keep page structure in src/editable/sections/HomeSections.tsx so one file governs the home experience.',
  'Use wide readable grids; never create skinny columns for paragraphs or cards.',
  'Use horizontal rails or marquees for dense browsing when scanning matters.',
  'Keep dynamic post fetching intact; do not replace posts with mock arrays.',
  'Use postHref() for all post links so task-specific routes keep working.',
] as const
