import { slot4BrandConfig } from '@/editable/theme/brand.config'

// Tasks whose UI must be hidden from every public surface (navbar, footer,
// home, search filter results + option, create picker option, stats). Their
// data + routes stay intact so a direct URL still renders the detail page.
export const uiHiddenTaskKeys = ['profile'] as const
export const isUiHiddenTask = (key: string) => (uiHiddenTaskKeys as readonly string[]).includes(key)

// Curated marketplace categories surfaced in the footer + home. Slugs match
// CATEGORY_OPTIONS so `/classified?category=<slug>` renders the right shelf.
export const marketplaceFooterCategories = [
  { name: 'Shopping', slug: 'shopping' },
  { name: 'Electric', slug: 'electric' },
  { name: 'Furniture', slug: 'furniture' },
  { name: 'Automotive', slug: 'automotive' },
  { name: 'Real Estate', slug: 'real-estate' },
  { name: 'Service', slug: 'service' },
  { name: 'Home Improvement', slug: 'home-improvement' },
  { name: 'Business', slug: 'business' },
] as const

// Public label for the classified task everywhere the user sees it.
export const classifiedDisplayLabel = 'The Market'
// Public label for members / posters of the marketplace.
export const marketplaceMemberLabel = 'Sellers'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'A curated marketplace for finds and offers',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'Curated marketplace',
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Post a listing', href: '/create' },
      secondary: { label: 'Contact', href: '/contact' },
    },
  },
  footer: {
    tagline: 'Curated finds. Real sellers.',
    description:
      `${slot4BrandConfig.siteName} is a curated marketplace where sellers post items, offers and services worth acting on — no clutter, no filler.`,
    marketplaceColumn: {
      title: classifiedDisplayLabel,
      categories: marketplaceFooterCategories,
    },
    columns: [
      {
        title: 'Site',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
          { label: 'Post a listing', href: '/create' },
        ],
      },
    ],
    bottomNote: 'Built for people who prefer signal over noise.',
  },
  commonLabels: {
    readMore: 'View listing',
    viewAll: 'Browse all',
    explore: 'Explore',
    latest: 'Fresh finds',
    related: 'More in this category',
    published: 'Posted',
  },
} as const
