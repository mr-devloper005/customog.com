import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: `${slot4BrandConfig.siteName} — a curated marketplace worth acting on`,
      description: `${slot4BrandConfig.siteName} is a curated marketplace where real sellers post finds, offers and services — no filler, no filler content, no dead links.`,
      openGraphTitle: `${slot4BrandConfig.siteName} — curated finds from real sellers`,
      openGraphDescription: 'Skip the noise. Browse a curated marketplace of items, offers and services — organized by category, priced upfront, and posted by verified sellers.',
      keywords: ['marketplace', 'listings', 'curated marketplace', 'buy and sell', 'local marketplace', 'finds and offers'],
    },
    hero: {
      badge: 'The Market · new drops weekly',
      title: ['Finds worth', 'acting on.'],
      description: `${slot4BrandConfig.siteName} is a curated marketplace. Real sellers, real inventory, real prices — with none of the filler you usually scroll past.`,
      primaryCta: { label: 'Browse The Market', href: '/classified' },
      secondaryCta: { label: 'Post a listing', href: '/create' },
      searchPlaceholder: 'Search finds, offers, services, categories…',
      focusLabel: 'The Market',
      featureCardBadge: 'featured find',
      featureCardTitle: 'A live look at the freshest listing on the shelf.',
      featureCardDescription: 'Every listing surfaced here was published in the last few days by a verified seller.',
    },
    intro: {
      badge: `Why sellers pick ${slot4BrandConfig.siteName}`,
      title: 'A calmer marketplace. Built for people who value their time.',
      paragraphs: [
        `${slot4BrandConfig.siteName} organizes listings into curated category shelves — so finding the right item takes seconds instead of scrolls.`,
        'Every seller is verified before their first drop goes live, and every listing carries an editorial check for price, category and clarity.',
        'The result: a marketplace where signal is default and noise is the exception.',
      ],
      sideBadge: 'What you get',
      sidePoints: [
        'Category shelves that make sense',
        'Verified sellers, direct contact',
        'Prices and location upfront on every listing',
        'Fresh drops every day — no dead-link graveyards',
      ],
      primaryLink: { label: 'Browse The Market', href: '/classified' },
      secondaryLink: { label: 'Post your first listing', href: '/create' },
    },
    cta: {
      badge: 'Start selling · start finding',
      title: 'Ready to skip the noise?',
      description: 'Post your first listing in under a minute, or dive into curated shelves handpicked for what actually moves.',
      primaryCta: { label: 'Post a listing', href: '/create' },
      secondaryCta: { label: 'Browse The Market', href: '/classified' },
    },
    taskSection: {
      heading: 'Fresh in {label}',
      descriptionSuffix: 'New drops from verified sellers.',
    },
  },
  about: {
    badge: `Meet ${slot4BrandConfig.siteName}`,
    title: `${slot4BrandConfig.siteName} exists because most marketplaces waste your time.`,
    description: `${slot4BrandConfig.siteName} is a curated marketplace. We hand-pick categories, verify every seller, and enforce clarity on every listing — so browsing feels like a curated shelf, not an endless scroll.`,
    paragraphs: [
      'We started with one belief: marketplaces should respect the reader. That means fewer listings, better organized, with the important details visible before you click.',
      'Every category shelf is curated by real humans. Every seller clears a lightweight verification before their first post goes live. Every listing carries an editorial check for price, condition and clarity.',
      'What we build is the opposite of an infinite scroll — it is a marketplace that ends, so you can actually finish browsing.',
    ],
    values: [
      {
        title: 'Verified from day one',
        description: 'Every seller clears a lightweight verification step before their first listing goes live — identity, contact channels, everything on the record.',
      },
      {
        title: 'Curated over crowded',
        description: 'Category shelves are hand-picked and editorially reviewed. Nothing gets bumped for algorithmic engagement — only for relevance.',
      },
      {
        title: 'Direct contact, always',
        description: 'Every listing links you straight to the seller. No middlemen, no in-app messaging tax, no artificial friction between buyer and seller.',
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Real people. Real replies. One working day.',
    description: `Tell us what you're trying to publish, browse or fix. We route every message to the right lane — no generic support bucket, no automated triage.`,
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: `Search — ${slot4BrandConfig.siteName}`,
      description: `Search every live listing across the ${slot4BrandConfig.siteName} marketplace by keyword, category and shelf.`,
    },
    hero: {
      badge: `Search ${slot4BrandConfig.siteName}`,
      title: 'Find the right listing — fast.',
      description: 'Search across every live listing. Filter by category or shelf and jump straight to the seller.',
      placeholder: 'Search finds, offers, services, categories…',
    },
    resultsTitle: 'Latest listings on the shelf',
  },
  create: {
    metadata: {
      title: `Post a listing — ${slot4BrandConfig.siteName}`,
      description: 'Publish a listing on The Market — the curated marketplace where real sellers reach real buyers.',
    },
    locked: {
      badge: 'Seller access',
      title: 'Sign in to post a listing.',
      description: `Publishing on ${slot4BrandConfig.siteName} is free — but every seller signs in first so we can verify identity and keep the shelves clean.`,
    },
    hero: {
      badge: 'Publish a listing',
      title: 'Post something worth finding.',
      description: 'Choose the shelf, add the details, and your listing goes live on The Market — where curated browsers are waiting.',
    },
    formTitle: 'Listing details',
    submitLabel: 'Publish listing',
    successTitle: 'Listing published.',
  },
  auth: {
    login: {
      metadataDescription: `Sign in to ${slot4BrandConfig.siteName} to post listings, message sellers, and save favorites.`,
      badge: 'Seller access',
      title: 'Welcome back to The Market.',
      description: 'Sign in to publish new listings, message sellers directly, and pick up where you left off on your saved finds.',
      formTitle: 'Sign in',
      submitLabel: 'Sign in',
      noAccount: `We couldn't find an account with those details. Create one and get verified in under a minute.`,
      success: 'Signed in. Redirecting…',
      createCta: 'Join The Market',
    },
    signup: {
      metadataDescription: `Join ${slot4BrandConfig.siteName} — a curated marketplace where verified sellers reach curated browsers.`,
      badge: `Join ${slot4BrandConfig.siteName}`,
      title: 'Join a marketplace built for real sellers.',
      description: 'Create an account, get verified, and publish your first listing in under a minute. Free forever for standard listings.',
      formTitle: 'Create your account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Welcome to The Market. Redirecting…',
      loginCta: 'Sign in instead',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'More field notes',
      fallbackTitle: 'Listing details',
    },
    listing: {
      relatedTitle: 'More directory records',
      fallbackTitle: 'Directory details',
    },
    image: {
      relatedTitle: 'More from the gallery',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Their content',
      fallbackDescription: 'Seller details will appear here once available.',
      visitButton: 'Visit their site',
    },
  },
} as const
