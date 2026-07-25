import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Clarify-inspired task surfaces.

  All tasks share one editorial identity: warm off-white pages, white surfaces,
  soft yellow accent, near-black text, hairline borders, large radii. Per-task
  kicker/note wording still varies so each page has its own voice, but the
  visual language is unified so the marketplace feels like one product.
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY_FONT =
  "'Plus Jakarta Sans', 'Aspekta', 'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
const BODY_FONT = "'Inter', 'Aspekta', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY_FONT,
  fontBody: BODY_FONT,
  bg: '#f5f4f3',
  surface: '#ffffff',
  raised: '#efeeec',
  text: '#2a2928',
  muted: '#63615e',
  line: '#e5e3df',
  accent: '#2a2928',
  accentSoft: '#fef7d5',
  onAccent: '#2a2928',
  glow: 'rgba(251,229,126,0.28)',
  radius: '1.5rem',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Field notes', note: 'Longer reads from the marketplace desk.' },
  listing: { ...base, kicker: 'Directory', note: 'Trusted businesses across the marketplace.' },
  classified: { ...base, kicker: 'The Market', note: 'Curated finds and offers from the community — ready to act on.' },
  image: { ...base, kicker: 'Gallery', note: 'A visual index of standout listings and moments.' },
  sbm: { ...base, kicker: 'Saved', note: 'Curated resources and links worth keeping.' },
  pdf: { ...base, kicker: 'Files', note: 'Downloadable references, guides and reports.' },
  profile: { ...base, kicker: 'Seller', note: 'A public seller profile within the marketplace.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.classified
}

/** All `--tk-*` tokens + font overrides for a task surface, ready for `style`. */
export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-accent-fill': '#fbe57e',
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': '#fbe57e',
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
