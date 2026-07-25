import Link from 'next/link'
import { ArrowUpRight, MapPin, Tag } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

// Reduce any content payload — rich HTML, entity-encoded HTML, or already-plain text — to
// a clean plain-text card summary. Card excerpts must never show raw markup regardless of
// what the content API sends.
export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function getEditablePrice(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.price === 'string' && content.price) ||
    (typeof content.amount === 'string' && content.amount) ||
    (typeof content.budget === 'string' && content.budget) ||
    ''
  return raw.trim()
}

export function getEditableLocation(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.location === 'string' && content.location) ||
    (typeof content.city === 'string' && content.city) ||
    (typeof content.address === 'string' && content.address) ||
    ''
  return raw.trim()
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

// Full-bleed editorial hero card — dark surface, oversized headline, price
// chip. Used for the primary "Featured find" slot on the home + archive pages.
export function EditorialFeatureCard({ post, href, label = 'Featured find' }: { post: SitePost; href: string; label?: string }) {
  const price = getEditablePrice(post)
  const location = getEditableLocation(post)
  return (
    <Link
      href={href}
      className={`group block min-w-0 overflow-hidden ${dc.surface.dark} ${dc.motion.lift}`}
    >
      <div className="relative min-h-[520px] p-8 sm:p-10 lg:min-h-[640px] lg:p-12">
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-80"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(42,41,40,0.15),rgba(42,41,40,0.85))]" />
        <div className="relative z-10 flex h-full min-h-[460px] flex-col justify-end lg:min-h-[560px]">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-page-text)]">
            {label}
          </span>
          <h3 className="editable-display mt-6 max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            {post.title}
          </h3>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-8 text-white/75">
            {getEditableExcerpt(post, 190)}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {price ? (
              <span className="rounded-full bg-[var(--slot4-accent-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--slot4-page-text)]">
                {price}
              </span>
            ) : null}
            {location ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-medium text-white/85">
                <MapPin className="h-4 w-4" /> {location}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              Open listing <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

// Horizontal rail card — used inside marquees/rails on the home page.
export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getEditableCategory(post)
  const price = getEditablePrice(post)
  return (
    <Link
      href={href}
      className={`group ${dc.layout.minRailCard} block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}
    >
      <div className={`${dc.media.frame} aspect-[4/5]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-page-text)]">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
          {category}
        </p>
        <h3 className={`editable-display mt-3 line-clamp-2 text-xl font-semibold leading-snug tracking-[-0.02em] ${pal.pageText}`}>
          {post.title}
        </h3>
        {price ? (
          <p className="mt-4 text-[1.05rem] font-semibold text-[var(--slot4-page-text)]">{price}</p>
        ) : (
          <p className={`mt-3 line-clamp-2 text-sm leading-6 ${pal.mutedText}`}>{getEditableExcerpt(post, 90)}</p>
        )}
      </div>
    </Link>
  )
}

// Compact index card — used in dense two-up stacks (e.g. sidebars).
export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getEditableCategory(post)
  return (
    <Link href={href} className={`group flex min-w-0 gap-4 rounded-[var(--editable-radius-md)] border ${pal.border} bg-transparent p-4 transition duration-500 hover:bg-[var(--slot4-panel-bg)]`}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-xs font-semibold text-[var(--slot4-page-text)]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-muted-text)]">
          <Tag className="h-3.5 w-3.5" /> {category}
        </p>
        <h3 className={`editable-display mt-1.5 line-clamp-2 text-base font-semibold leading-snug tracking-[-0.02em] ${pal.pageText}`}>
          {post.title}
        </h3>
      </div>
    </Link>
  )
}

// Listing card — image-forward marketplace tile with price + location.
export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getEditableCategory(post)
  const price = getEditablePrice(post)
  const location = getEditableLocation(post)
  return (
    <Link
      href={href}
      className={`group grid min-w-0 gap-6 overflow-hidden ${dc.surface.card} p-5 ${dc.motion.lift} sm:grid-cols-[260px_minmax(0,1fr)]`}
    >
      <div className={`${dc.media.frame} aspect-[4/3] sm:aspect-auto sm:min-h-[200px]`}>
        <img
          src={getEditablePostImage(post)}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        {price ? (
          <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-xs font-semibold text-[var(--slot4-page-text)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="min-w-0 p-2 sm:py-4 sm:pr-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
          {category} · Listing {String(index + 1).padStart(2, '0')}
        </p>
        <h2 className={`editable-display mt-3 line-clamp-2 text-2xl font-semibold leading-snug tracking-[-0.02em] ${pal.pageText} sm:text-[1.75rem]`}>
          {post.title}
        </h2>
        <p className={`mt-4 line-clamp-3 text-[15px] leading-7 ${pal.mutedText}`}>{getEditableExcerpt(post, 200)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {location ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--slot4-muted-text)]">
              <MapPin className="h-4 w-4" /> {location}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--slot4-page-text)]">
            View listing <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
