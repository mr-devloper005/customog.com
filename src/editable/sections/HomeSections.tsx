import Link from 'next/link'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import {
  classifiedDisplayLabel,
  marketplaceMemberLabel,
  marketplaceFooterCategories,
  isUiHiddenTask,
} from '@/editable/content/global.content'
import {
  getEditablePostImage,
  getEditableCategory,
  getEditablePrice,
  getEditableLocation,
  getEditableExcerpt,
  postHref,
} from '@/editable/cards/PostCards'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-8 lg:px-10'

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

function bestHeroImage(posts: SitePost[]) {
  for (const post of posts) {
    const img = getEditablePostImage(post)
    if (img && !img.includes('placeholder')) return img
  }
  return '/placeholder.svg?height=1100&width=900'
}

/* ------------------------------ Hero ----------------------------------- */
export function EditableHomeHero({ primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const heroImage = bestHeroImage(pool)
  const featured = pool[0]
  const featuredPrice = featured ? getEditablePrice(featured) : ''
  const featuredCategory = featured ? getEditableCategory(featured) : ''

  return (
    <section className="relative overflow-hidden bg-[var(--slot4-page-bg)]">
      <div className={`${container} grid gap-14 pb-16 pt-14 sm:pb-20 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28 lg:pt-24`}>
        <EditableReveal index={0} className="flex flex-col justify-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
            {classifiedDisplayLabel} · new drops weekly
          </span>
          <h1 className="editable-display editable-display-h1 mt-8 text-[var(--slot4-page-text)]">
            Finds worth <em className="not-italic underline decoration-[var(--slot4-accent-fill)] decoration-[10px] underline-offset-[6px]">acting on</em>.
          </h1>
          <p className="mt-8 max-w-xl text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)] sm:text-lg">
            {SITE_CONFIG.name} is a curated marketplace. Real {marketplaceMemberLabel.toLowerCase()}, real
            inventory, real prices — with none of the filler you usually scroll past.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href={primaryRoute}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-4 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
            >
              Browse {classifiedDisplayLabel} <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-7 py-4 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)]"
            >
              Post a listing
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[var(--slot4-muted-text)]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--slot4-page-text)]" /> Verified {marketplaceMemberLabel.toLowerCase()}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--slot4-page-text)]" /> Location-aware
            </span>
            <span className="hidden items-center gap-2 sm:inline-flex">
              <Package className="h-4 w-4 text-[var(--slot4-page-text)]" /> Refreshed daily
            </span>
          </div>
        </EditableReveal>

        <EditableReveal index={1} className="relative">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-[var(--slot4-media-bg)]">
            <img src={heroImage} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-[var(--slot4-page-bg)]/95 p-5 backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                {featuredCategory || 'Featured find'}
              </p>
              <div className="mt-2 flex items-start justify-between gap-4">
                <p className="editable-display line-clamp-2 text-[1.15rem] font-semibold leading-snug tracking-[-0.02em] text-[var(--slot4-page-text)]">
                  {featured?.title || `Fresh drops on ${SITE_CONFIG.name}`}
                </p>
                {featuredPrice ? (
                  <span className="shrink-0 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-sm font-semibold text-[var(--slot4-page-text)]">
                    {featuredPrice}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-6 -top-6 hidden h-32 w-32 rounded-full bg-[var(--slot4-accent-fill)] blur-3xl opacity-70 lg:block" />
        </EditableReveal>
      </div>
    </section>
  )
}

/* -------------------------- Categories marquee ------------------------- */
export function EditableStoryRail(_: HomeSectionProps) {
  const items = [...marketplaceFooterCategories, ...marketplaceFooterCategories]
  return (
    <EditableReveal index={0} as="section" className="border-y border-[var(--editable-border)] bg-[var(--slot4-page-bg)] py-8">
      <div className="relative overflow-hidden">
        <div className="editable-marquee-track flex w-max gap-3 whitespace-nowrap">
          {items.map((item, idx) => (
            <Link
              key={`${item.slug}-${idx}`}
              href={`/classified?category=${item.slug}`}
              className="group inline-flex items-center gap-3 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-5 py-2.5 text-sm font-medium text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-accent-fill)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--slot4-accent-fill)] transition group-hover:bg-[var(--slot4-page-text)]" />
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </EditableReveal>
  )
}

/* ------------------------ Alternating feature rows --------------------- */
function FeatureRow({
  eyebrow,
  title,
  copy,
  bullets,
  image,
  reversed,
  index,
}: {
  eyebrow: string
  title: string
  copy: string
  bullets: string[]
  image: string
  reversed?: boolean
  index: number
}) {
  return (
    <EditableReveal
      index={index}
      as="div"
      className={`grid gap-12 lg:grid-cols-2 lg:items-center ${reversed ? 'lg:[&>*:first-child]:order-2' : ''}`}
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
          {eyebrow}
        </p>
        <h3 className="editable-display editable-display-h2 mt-6 text-[var(--slot4-page-text)]">
          {title}
        </h3>
        <p className="mt-6 max-w-lg text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">{copy}</p>
        <ul className="mt-8 grid gap-3">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-3 text-[15px] leading-7 text-[var(--slot4-page-text)]">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                <Check className="h-3 w-3 text-[var(--slot4-page-text)]" />
              </span>
              {bullet}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative overflow-hidden rounded-[2rem] bg-[var(--slot4-media-bg)]">
        <div className="relative aspect-[4/5] w-full">
          <img src={image} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </EditableReveal>
  )
}

export function EditableMagazineSplit({ posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const imgA = pool[1] ? getEditablePostImage(pool[1]) : bestHeroImage(pool)
  const imgB = pool[3] ? getEditablePostImage(pool[3]) : bestHeroImage(pool)

  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-24 sm:py-28 lg:py-32`}>
        <EditableReveal index={0} className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
            Why sellers pick {SITE_CONFIG.name}
          </p>
          <h2 className="editable-display editable-display-h2 mt-6">
            A calmer marketplace. Built for people who value their time.
          </h2>
        </EditableReveal>

        <div className="mt-20 grid gap-24">
          <FeatureRow
            index={1}
            eyebrow="Sellers"
            title={`Real ${marketplaceMemberLabel.toLowerCase()}. Verified before they post.`}
            copy={`Every seller on ${SITE_CONFIG.name} clears a lightweight verification step before their first listing goes live — so what you see is what you get.`}
            bullets={[
              'Verified identity + contact channels',
              'Transparent listing history on every profile',
              'Direct-to-seller messaging with zero middlemen',
            ]}
            image={imgA}
          />
          <FeatureRow
            index={2}
            eyebrow="Listings"
            title="Curated finds — not endless noise."
            copy="Category shelves, freshness signals and human editorial checks keep the catalog scan-friendly. You surface an offer that fits in seconds, not scrolls."
            bullets={[
              'Curated shelves by category, location and freshness',
              'Price and condition upfront on every card',
              'Save, message, and revisit from any device',
            ]}
            image={imgB}
            reversed
          />
        </div>
      </div>
    </section>
  )
}

/* ------------------------- Categories grid + stats --------------------- */
function StatTile({ label, value, index }: { label: string; value: string; index: number }) {
  return (
    <EditableReveal
      index={index}
      as="div"
      className="flex flex-col justify-between rounded-[2rem] border border-white/10 bg-white/5 p-8 text-white"
    >
      <p className="editable-display text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">{value}</p>
      <p className="mt-8 text-sm text-white/70">{label}</p>
    </EditableReveal>
  )
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])

  // Categories grid — three curated shelves
  const featuredCategories = marketplaceFooterCategories.slice(0, 6)

  // Featured + stats — real data
  const featured = pool[0]
  const feedCount = pool.length
  const activeCategories = new Set(pool.map((p) => getEditableCategory(p)).filter(Boolean)).size
  const withLocation = pool.filter((p) => getEditableLocation(p)).length
  const withPrice = pool.filter((p) => getEditablePrice(p)).length

  // Dynamic listing grids from time sections
  const dynamicShelves = (timeSections.length ? timeSections : [
    { key: 'fresh', posts: pool.slice(0, 8), href: primaryRoute },
    { key: 'popular', posts: pool.slice(8, 16), href: primaryRoute },
  ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])
    .filter((s) => s.posts.length)
    .slice(0, 2)

  const shelfCopy: Record<string, { eyebrow: string; title: string }> = {
    spotlight: { eyebrow: 'Fresh drops', title: 'New this week' },
    browse: { eyebrow: 'Trending', title: 'Popular this month' },
    index: { eyebrow: 'Evergreen', title: 'From the shelf' },
    fresh: { eyebrow: 'Fresh drops', title: 'New this week' },
    popular: { eyebrow: 'Trending', title: 'Popular this month' },
  }

  return (
    <>
      {/* Categories grid */}
      <section className="bg-[var(--slot4-page-bg)]">
        <div className={`${container} border-t border-[var(--editable-border)] py-24 sm:py-28`}>
          <EditableReveal index={0} className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                Browse by category
              </p>
              <h2 className="editable-display editable-display-h2 mt-5">
                Every corner of {classifiedDisplayLabel}.
              </h2>
            </div>
            <Link
              href="/classified"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:text-[var(--slot4-muted-text)]"
            >
              See every category <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCategories.map((cat, i) => {
              const preview = pool.find((p) => getEditableCategory(p).toLowerCase() === cat.name.toLowerCase())
              const img = preview ? getEditablePostImage(preview) : bestHeroImage(pool)
              return (
                <EditableReveal key={cat.slug} index={i + 1} as="div">
                  <Link
                    href={`/classified?category=${cat.slug}`}
                    className="group flex h-full flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] transition duration-500 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--slot4-media-bg)]">
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-4 p-6">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                          Category
                        </p>
                        <h3 className="editable-display mt-2 text-xl font-semibold tracking-[-0.02em]">
                          {cat.name}
                        </h3>
                      </div>
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)] transition duration-500 group-hover:bg-[var(--slot4-page-text)] group-hover:text-[var(--slot4-accent-fill)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </EditableReveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured + stats — real data on dark surface */}
      <section className="bg-[var(--slot4-dark-bg)] text-white">
        <div className={`${container} py-24 sm:py-28 lg:py-32`}>
          <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <EditableReveal index={0}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-accent-fill)]">
                {classifiedDisplayLabel} · by the numbers
              </p>
              <h2 className="editable-display editable-display-h2 mt-6">
                A working marketplace, not a graveyard of dead links.
              </h2>
              <p className="mt-6 max-w-xl text-lg text-white/70">
                Live counts from the current feed on {SITE_CONFIG.name}. Every shelf you see updates as
                {' '}{marketplaceMemberLabel.toLowerCase()} post new inventory.
              </p>
            </EditableReveal>
            {featured ? (
              <EditableReveal index={1}>
                <Link
                  href={postHref(primaryTask, featured, primaryRoute)}
                  className="group block overflow-hidden rounded-[2rem] bg-white/5 transition hover:bg-white/8"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                    <img
                      src={getEditablePostImage(featured)}
                      alt={featured.title}
                      className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-5 top-5 rounded-full bg-[var(--slot4-accent-fill)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-page-text)]">
                      Editor's pick
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
                      {getEditableCategory(featured)}
                    </p>
                    <h3 className="editable-display mt-3 line-clamp-2 text-xl font-semibold leading-snug tracking-[-0.02em]">
                      {featured.title}
                    </h3>
                    <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-accent-fill)]">
                      View listing <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              </EditableReveal>
            ) : null}
          </div>
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile index={2} label={`Live listings on ${SITE_CONFIG.name}`} value={String(feedCount || 0)} />
            <StatTile index={3} label="Active categories in the feed" value={String(activeCategories || 0)} />
            <StatTile index={4} label="Listings with location details" value={String(withLocation || 0)} />
            <StatTile index={5} label="Listings priced upfront" value={String(withPrice || 0)} />
          </div>
        </div>
      </section>

      {/* Dynamic listing grids from real time sections */}
      {dynamicShelves.map((shelf, sIdx) => {
        const copy = shelfCopy[shelf.key] || { eyebrow: 'Discover', title: 'More to explore' }
        return (
          <section key={shelf.key} className={sIdx % 2 === 0 ? 'bg-[var(--slot4-page-bg)]' : 'bg-[var(--slot4-warm)]'}>
            <div className={`${container} py-24 sm:py-28`}>
              <EditableReveal index={0} className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                    {copy.eyebrow}
                  </p>
                  <h2 className="editable-display editable-display-h2 mt-5">
                    {copy.title}
                  </h2>
                </div>
                <Link
                  href={shelf.href || primaryRoute}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:text-[var(--slot4-muted-text)]"
                >
                  Browse the shelf <ArrowUpRight className="h-4 w-4" />
                </Link>
              </EditableReveal>
              <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shelf.posts.slice(0, 8).map((post, i) => (
                  <EditableReveal key={post.id || post.slug} index={i} as="div">
                    <DynamicListingCard post={post} href={postHref(primaryTask, post, primaryRoute)} />
                  </EditableReveal>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

function DynamicListingCard({ post, href }: { post: SitePost; href: string }) {
  const category = getEditableCategory(post)
  const price = getEditablePrice(post)
  const location = getEditableLocation(post)
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] transition duration-500 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)]">
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        {price ? (
          <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-xs font-semibold text-[var(--slot4-page-text)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-muted-text)]">
          {category}
        </p>
        <h3 className="editable-display mt-2 line-clamp-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-[var(--slot4-page-text)]">
          {post.title}
        </h3>
        {location ? (
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[var(--slot4-muted-text)]">
            <MapPin className="h-3.5 w-3.5" /> {location}
          </p>
        ) : (
          <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-[var(--slot4-muted-text)]">
            {getEditableExcerpt(post, 100)}
          </p>
        )}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--slot4-page-text)]">
          View listing <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

/* --------------------------- Social proof band ------------------------- */
const socialProof = [
  {
    quote: `${classifiedDisplayLabel} is the first marketplace where I actually finish scrolling — not the other way around.`,
    author: 'Priya D.',
    role: `${marketplaceMemberLabel.slice(0, -1)} · Furniture`,
  },
  {
    quote: 'Listed an item at 9am, met a verified buyer by lunchtime. Nothing else moves this fast.',
    author: 'Marcus L.',
    role: `${marketplaceMemberLabel.slice(0, -1)} · Electric`,
  },
  {
    quote: 'The category shelves are the difference. Everything is where I expect it to be.',
    author: 'Sana K.',
    role: 'Buyer · Home Improvement',
  },
]

export function EditableSocialProof(_: HomeSectionProps) {
  return (
    <section className="bg-[var(--slot4-warm)]">
      <div className={`${container} py-24 sm:py-28`}>
        <EditableReveal index={0} className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
            What {marketplaceMemberLabel.toLowerCase()} are saying
          </p>
          <h2 className="editable-display editable-display-h2 mt-5">
            A marketplace people actually recommend.
          </h2>
        </EditableReveal>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {socialProof.map((item, i) => (
            <EditableReveal key={item.author} index={i + 1} as="figure" className="flex flex-col justify-between rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7">
              <blockquote className="editable-display text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-[var(--slot4-page-text)]">
                "{item.quote}"
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-xs font-semibold text-[var(--slot4-page-text)]">
                  {item.author.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--slot4-page-text)]">{item.author}</p>
                  <p className="text-xs text-[var(--slot4-muted-text)]">{item.role}</p>
                </div>
              </figcaption>
            </EditableReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------- FAQ ---------------------------------- */
const faqs = [
  {
    q: `How is ${classifiedDisplayLabel} different from a regular classifieds site?`,
    a: `Every listing on ${SITE_CONFIG.name} is placed by a verified ${marketplaceMemberLabel.toLowerCase().slice(0, -1)} and organized into curated category shelves. No filler, no scraped inventory, no dead links.`,
  },
  {
    q: 'Is it free to post a listing?',
    a: `Yes — creating an account and publishing a standard listing on ${SITE_CONFIG.name} is free. Featured placements are optional and can be added at any time.`,
  },
  {
    q: 'How do I contact a seller?',
    a: 'Every listing has a "Contact seller" action in the sidebar with the phone, email or website channel the seller chose to share. Nothing runs through us — you talk to them directly.',
  },
  {
    q: 'Can I list items from any location?',
    a: 'Yes. Add a location on your listing and buyers filtering by geography will surface it. Location is optional but strongly recommended.',
  },
  {
    q: 'How do I know a seller is legitimate?',
    a: `${marketplaceMemberLabel} on ${SITE_CONFIG.name} complete a lightweight verification before their first listing goes live, and every listing carries an editorial check.`,
  },
]

function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  return (
    <EditableReveal
      index={index}
      as="details"
      className="group border-b border-[var(--editable-border)] py-6 [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer items-start justify-between gap-6">
        <span className="editable-display text-xl font-semibold leading-snug tracking-[-0.02em] text-[var(--slot4-page-text)] sm:text-2xl">
          {q}
        </span>
        <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] transition group-open:rotate-180 group-open:bg-[var(--slot4-accent-fill)]">
          <ChevronDown className="h-4 w-4" />
        </span>
      </summary>
      <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[var(--slot4-muted-text)]">{a}</p>
    </EditableReveal>
  )
}

export function EditableHomeFaq(_: HomeSectionProps) {
  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-24 sm:py-28 lg:py-32`}>
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <EditableReveal index={0}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
              Frequently asked
            </p>
            <h2 className="editable-display editable-display-h2 mt-5">
              Everything about {classifiedDisplayLabel}.
            </h2>
            <p className="mt-6 max-w-md text-[1rem] leading-7 text-[var(--slot4-muted-text)]">
              Still curious? Reach the {SITE_CONFIG.name} desk directly and we'll walk you through it.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:text-[var(--slot4-muted-text)]"
            >
              Talk to the desk <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>
          <div>
            {faqs.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} index={i + 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------- CTA ---------------------------------- */
export function EditableHomeCta() {
  const cta = pagesContent.home.cta
  return (
    <EditableReveal
      index={0}
      as="section"
      id="get-app"
      className="scroll-mt-24 bg-[var(--slot4-page-bg)]"
    >
      <div className={`${container} pb-28`}>
        <div className="relative overflow-hidden rounded-[2rem] bg-[var(--slot4-accent-fill)] px-8 py-16 sm:px-14 sm:py-24 lg:px-20 lg:py-28">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/30 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-page-text)]/70">
                {cta.badge}
              </p>
              <h2 className="editable-display editable-display-h2 mt-6 text-[var(--slot4-page-text)]">
                {cta.title}
              </h2>
            </div>
            <div>
              <p className="text-lg leading-8 text-[var(--slot4-page-text)]/80">{cta.description}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={cta.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-7 py-4 text-sm font-semibold text-[var(--slot4-accent-fill)] transition duration-500 hover:bg-[var(--slot4-page-bg)] hover:text-[var(--slot4-page-text)]"
                >
                  {cta.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={cta.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--slot4-page-text)] px-7 py-4 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
                >
                  {cta.secondaryCta.label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EditableReveal>
  )
}

// Keep the isUiHiddenTask import used at runtime so the guard is available if
// a future section references tasks directly. (No-op right now; sections here
// only surface the classified/marketplace lane by construction.)
void isUiHiddenTask
void Search
void Tag
