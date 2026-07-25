import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

// Voices for each task's archive header. The public UI only surfaces the
// classified voice on the marketplace; the rest stay defined so archive pages
// keep their tone if they are ever re-enabled.
export const taskPageVoices = {
  classified: {
    eyebrow: 'The Market',
    headline: 'The Market — fresh finds from verified sellers.',
    description: 'Every listing is placed by a verified seller and organized into a curated category shelf. Price, condition and contact channels are visible upfront.',
    filterLabel: 'Filter by category',
    secondaryNote: 'Curated shelves. Zero filler. Direct-to-seller.',
    chips: ['Verified sellers', 'Curated shelves', 'Prices upfront'],
  },
  article: {
    eyebrow: 'Field notes',
    headline: 'Longer reads from the marketplace desk.',
    description: 'Stories, guides and dispatches from the categories and sellers that make up The Market.',
    filterLabel: 'Filter by topic',
    secondaryNote: 'A slower read. Written to be finished.',
    chips: ['Editorial pacing', 'Field notes', 'Long-read friendly'],
  },
  listing: {
    eyebrow: 'Directory',
    headline: 'Trusted businesses across the marketplace.',
    description: 'A curated directory of businesses, services and vendors — verified before listing.',
    filterLabel: 'Filter by business category',
    secondaryNote: 'Compare, contact, and act — no middlemen.',
    chips: ['Verified businesses', 'Direct contact', 'Compare-friendly'],
  },
  image: {
    eyebrow: 'Gallery',
    headline: 'A visual index of standout listings and moments.',
    description: 'Photography, showcase shots and gallery pieces from The Market community.',
    filterLabel: 'Filter by visual category',
    secondaryNote: 'Let the image lead. Details on tap.',
    chips: ['Gallery', 'Visual-first', 'Curated'],
  },
  sbm: {
    eyebrow: 'Saved',
    headline: 'Curated resources and links worth keeping.',
    description: 'Reference material, community links and outside resources chosen for The Market audience.',
    filterLabel: 'Filter by collection',
    secondaryNote: 'A quiet reference shelf.',
    chips: ['Collections', 'Reference', 'Curated'],
  },
  pdf: {
    eyebrow: 'Files',
    headline: 'Downloadable guides, reports and references.',
    description: 'Formal documents, price sheets and reference material to download and share.',
    filterLabel: 'Filter by document type',
    secondaryNote: 'Downloadable, no signup required.',
    chips: ['Guides', 'Reports', 'Downloadable'],
  },
  profile: {
    eyebrow: 'Seller',
    headline: 'Meet the seller.',
    description: 'A public seller profile within the marketplace.',
    filterLabel: 'Filter seller category',
    secondaryNote: 'Identity, contact channels and listings — on one page.',
    chips: ['Identity first', 'Verified', 'Direct contact'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
