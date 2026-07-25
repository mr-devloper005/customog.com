import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Bookmark,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  Heart,
  Layers,
  Mail,
  MapPin,
  Package,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  UserRound,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import {
  classifiedDisplayLabel,
  marketplaceMemberLabel,
  isUiHiddenTask,
} from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export async function generateEditableDetailMetadata(
  task: TaskKey,
  params: Promise<{ slug?: string; username?: string }>,
) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({
  task,
  params,
}: {
  task: TaskKey
  params: Promise<{ slug?: string; username?: string }>
}) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  // Profile stays functional at direct URLs but has no "more profiles" strip.
  const related = isUiHiddenTask(task)
    ? []
    : (await fetchTaskPosts(task, 8)).filter((item) => item.slug !== post.slug).slice(0, 6)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

/* ------------------------------ helpers ------------------------------ */
const getContent = (post: SitePost) =>
  post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media)
    ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const images = Array.isArray(content.images)
    ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar', 'cover']
    .map((key) => asText(content[key]))
    .filter((url) => url && isUrl(url))
  return [...media, ...images, ...singleImages].filter(Boolean).slice(0, 16)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return (
    asText(content.body) ||
    asText(content.description) ||
    asText(content.details) ||
    post.summary ||
    'Details will appear here once available.'
  )
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const safeUrl = (value: string) => (/^https?:\/\//i.test(value) ? value : '#')

const linkifyMarkdown = (value: string) =>
  value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_m, label, url) =>
    `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`,
  )

const linkifyText = (value: string) =>
  linkifyMarkdown(value).replace(
    /(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi,
    (_m, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`,
  )

const hardenLinks = (html: string) =>
  html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_m, attrs) => {
    let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    if (!/\starget=/i.test(next)) next += ' target="_blank"'
    if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
    return `<a ${next}>`
  })

const sanitizeHtml = (html: string) =>
  hardenLinks(
    html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'),
  )

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) =>
  post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  return lead && lead !== stripHtml(getBody(post)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) =>
  asText(getContent(post).category) || post.tags?.[0] || fallback
const tagsOf = (post: SitePost) =>
  Array.isArray(post.tags) ? post.tags.filter((tag) => typeof tag === 'string' && tag).slice(0, 10) : []

const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

const getInitial = (post: SitePost) => (post.title || '?').trim().charAt(0).toUpperCase() || '?'

/* ------------------------------ dispatcher ------------------------------ */
export function TaskDetailView({
  task,
  post,
  related,
  comments = [],
}: {
  task: TaskKey
  post: SitePost
  related: SitePost[]
  comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

/* ================================================================== *
 *                        CLASSIFIED DETAIL                           *
 *  Full-bleed hero photo with editorial overlay + inline meta rail,  *
 *  two-column body (masonry gallery + spec table + description +     *
 *  FAQ), sticky action card with seller mini-panel, related rail.    *
 * ================================================================== */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  const [heroImage, ...restImages] = gallery
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const category = getField(post, ['category']) || tagsOf(post)[0] || 'Marketplace'
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const sellerName = getField(post, ['seller', 'sellerName', 'ownerName', 'name']) || `A verified ${marketplaceMemberLabel.toLowerCase().slice(0, -1)}`
  const sellerRole = getField(post, ['sellerRole', 'sellerTitle', 'company']) || category
  const mapSrc = mapSrcFor(post)
  const tags = tagsOf(post)
  const specs = [
    ['Price', price || 'Open offer'],
    ['Condition', condition || 'See details'],
    ['Category', category],
    ['Location', location || 'On request'],
  ] as const

  const faqItems = [
    {
      q: 'Is the price negotiable?',
      a: price
        ? `The listed price is ${price}. Reach out to the seller directly to ask about offers or bundle deals.`
        : 'This listing is open to offers. Reach out to the seller directly to discuss.',
    },
    {
      q: 'How do I inspect or collect the item?',
      a: location
        ? `The seller is based near ${location}. Arrange inspection or collection with them directly via the contact panel.`
        : 'Contact the seller for inspection details and delivery / collection options.',
    },
    {
      q: 'What condition is it in?',
      a: condition
        ? `The seller has marked this listing as "${condition}". Check the description and gallery for more context.`
        : 'The seller has not marked a condition — check the description and gallery, or ask directly.',
    },
  ]

  return (
    <>
      {/* Full-bleed editorial hero */}
      <header className="relative isolate">
        <div className="relative h-[60vh] min-h-[520px] w-full overflow-hidden bg-[var(--slot4-dark-bg)]">
          <img
            src={heroImage}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(42,41,40,0.35)_0%,rgba(42,41,40,0.15)_45%,rgba(42,41,40,0.92)_100%)]" />
          <div className="relative mx-auto flex h-full max-w-[var(--editable-container)] flex-col justify-between px-5 pb-14 pt-8 text-white sm:px-8 sm:pb-16 sm:pt-10 lg:px-10">
            <div className="flex items-center justify-between gap-4">
              <Link
                href="/classified"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white/95 backdrop-blur transition hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" /> Back to {classifiedDisplayLabel}
              </Link>
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                  aria-label="Save listing"
                >
                  <Heart className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <EditableReveal index={0} className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
                  <Sparkles className="h-3.5 w-3.5" /> {category}
                </span>
                {condition ? (
                  <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur">
                    {condition}
                  </span>
                ) : null}
                {location ? (
                  <span className="inline-flex items-center gap-1.5 text-sm text-white/85">
                    <MapPin className="h-4 w-4" /> {location}
                  </span>
                ) : null}
              </div>
              <h1 className="editable-display editable-display-h1 mt-6 text-white">{post.title}</h1>
              {leadText(post) ? (
                <p className="mt-6 max-w-3xl text-lg leading-8 text-white/80">{leadText(post)}</p>
              ) : null}
            </EditableReveal>
          </div>
        </div>

        {/* Meta rail — inline stat strip flush against the hero */}
        <div className="relative -mt-10 sm:-mt-14">
          <div className="mx-auto max-w-[var(--editable-container)] px-5 sm:px-8 lg:px-10">
            <EditableReveal
              index={0}
              className="grid gap-px overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-line)] shadow-[0_20px_50px_rgba(42,41,40,0.15)] sm:grid-cols-4"
            >
              <SpecTile label="Price" value={price || 'Open offer'} accent />
              <SpecTile label="Condition" value={condition || 'See details'} />
              <SpecTile label="Location" value={location || 'On request'} />
              <SpecTile label="Verified" value={marketplaceMemberLabel.slice(0, -1)} icon />
            </EditableReveal>
          </div>
        </div>
      </header>

      {/* Body: gallery + specs + description on left, sticky action panel on right */}
      <section className="mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-10">
        <EditableReveal index={0} as="article" className="min-w-0">
          {/* Masonry gallery — auction-house style */}
          {restImages.length ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Gallery</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {restImages.slice(0, 6).map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    className={`relative overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-raised)] ${
                      i === 0 ? 'col-span-2 aspect-[16/10] sm:col-span-2 sm:row-span-2 sm:aspect-square' : 'aspect-square'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Structured spec table */}
          <div className="mt-16">
            <div className="flex items-center gap-3">
              <Layers className="h-4 w-4 text-[var(--tk-text)]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                At a glance
              </p>
            </div>
            <div className="mt-5 divide-y divide-[var(--tk-line)] rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              {specs.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[1fr_2fr] gap-4 px-6 py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--tk-muted)]">
                    {label}
                  </dt>
                  <dd className="text-[15px] font-medium text-[var(--tk-text)]">{value}</dd>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="mt-16">
            <h2 className="editable-display editable-display-h2">About this listing</h2>
            <BodyContent post={post} />
            {tags.length ? (
              <div className="mt-8 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--tk-muted)]"
                  >
                    <Tag className="h-3 w-3" /> {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Map */}
          {mapSrc ? (
            <div className="mt-16">
              <h3 className="editable-display editable-display-h3">Where to find it</h3>
              <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <div className="flex items-center gap-2 border-b border-[var(--tk-line)] p-4 text-sm font-medium">
                  <MapPin className="h-4 w-4 text-[var(--tk-text)]" /> {location || post.title}
                </div>
                <iframe src={mapSrc} title="Map" loading="lazy" className="h-80 w-full border-0" />
              </div>
            </div>
          ) : null}

          {/* FAQ accordion */}
          <div className="mt-16">
            <h3 className="editable-display editable-display-h3">Commonly asked</h3>
            <div className="mt-4">
              {faqItems.map((item, i) => (
                <details
                  key={item.q}
                  className="group border-b border-[var(--tk-line)] py-5 [&_summary::-webkit-details-marker]:hidden"
                  {...(i === 0 ? { open: true } : {})}
                >
                  <summary className="flex cursor-pointer items-start justify-between gap-6">
                    <span className="editable-display text-lg font-medium leading-snug tracking-[-0.02em] sm:text-xl">
                      {item.q}
                    </span>
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] text-[var(--tk-text)] transition group-open:rotate-180 group-open:bg-[var(--slot4-accent-fill)]">
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[var(--tk-muted)]">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </EditableReveal>

        {/* Sticky action rail */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <EditableReveal index={1} as="div">
            <div className="rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                {price ? 'Listed at' : 'Ask the seller'}
              </p>
              <p className="editable-display mt-3 text-[2.5rem] font-medium leading-none tracking-[-0.02em]">
                {price || 'Open offer'}
              </p>
              {condition ? <p className="mt-2 text-sm text-[var(--tk-muted)]">Condition: {condition}</p> : null}

              <div className="mt-7 grid gap-3">
                {phone ? (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3.5 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
                  >
                    <Phone className="h-4 w-4" /> Call seller
                  </a>
                ) : null}
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--tk-text)] px-6 py-3.5 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--tk-bg)]"
                  >
                    <Mail className="h-4 w-4" /> Email seller
                  </a>
                ) : null}
                {!phone && !email && website ? (
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3.5 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
                  >
                    Contact seller <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>

              <div className="mt-7 grid gap-2.5 border-t border-[var(--tk-line)] pt-6 text-sm">
                {location ? (
                  <div className="flex items-start gap-3 text-[var(--tk-text)]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                    <span>{location}</span>
                  </div>
                ) : null}
                {phone ? (
                  <div className="flex items-start gap-3 text-[var(--tk-text)]">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                    <span>{phone}</span>
                  </div>
                ) : null}
                {email ? (
                  <div className="flex items-start gap-3 break-all text-[var(--tk-text)]">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                    <span>{email}</span>
                  </div>
                ) : null}
                {website ? (
                  <div className="flex items-start gap-3 break-all text-[var(--tk-text)]">
                    <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                    <a href={website} target="_blank" rel="noreferrer" className="transition hover:text-[var(--tk-muted)]">
                      {website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </EditableReveal>

          {/* Seller mini card — no link out to profile (profile is hidden) */}
          <EditableReveal index={2} as="div">
            <div className="rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                {marketplaceMemberLabel.slice(0, -1)}
              </p>
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-lg font-medium text-[var(--tk-text)]">
                  {(sellerName || '?').trim().charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="editable-display truncate text-lg font-medium tracking-[-0.02em]">{sellerName}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--tk-muted)]">
                    {sellerRole}
                  </p>
                </div>
              </div>
              <ul className="mt-6 grid gap-3 text-sm">
                <TrustRow icon={ShieldCheck} label="Identity verified before publishing" />
                <TrustRow icon={CheckCircle2} label="Listing reviewed by an editor" />
                <TrustRow icon={Package} label="Direct-to-seller — no middleman" />
              </ul>
            </div>
          </EditableReveal>
        </aside>
      </section>

      {/* Related rail — horizontal, tight */}
      {related.length ? (
        <section className="border-t border-[var(--tk-line)] bg-[var(--tk-surface)]">
          <div className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
            <EditableReveal index={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  More in {category.toLowerCase()}
                </p>
                <h2 className="editable-display editable-display-h2 mt-4">You might also like</h2>
              </div>
              <Link
                href="/classified"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--tk-text)] transition hover:text-[var(--tk-muted)]"
              >
                Browse whole shelf <ArrowUpRight className="h-4 w-4" />
              </Link>
            </EditableReveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.slice(0, 4).map((item, i) => (
                <EditableReveal key={item.id || item.slug} index={i + 1} as="div">
                  <RelatedListingCard post={item} />
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}

function SpecTile({
  label,
  value,
  accent = false,
  icon = false,
}: {
  label: string
  value: string
  accent?: boolean
  icon?: boolean
}) {
  return (
    <div
      className={`flex flex-col gap-2 p-6 sm:p-7 ${accent ? 'bg-[var(--slot4-accent-fill)] text-[var(--tk-text)]' : 'bg-[var(--tk-surface)] text-[var(--tk-text)]'}`}
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</span>
      <span className="editable-display flex items-center gap-2 text-[1.35rem] font-medium leading-tight tracking-[-0.02em]">
        {icon ? <ShieldCheck className="h-5 w-5" /> : null}
        {value}
      </span>
    </div>
  )
}

function TrustRow({ icon: Icon, label }: { icon: typeof ShieldCheck; label: string }) {
  return (
    <li className="flex items-start gap-3 text-[var(--tk-text)]">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
        <Icon className="h-3.5 w-3.5 text-[var(--tk-text)]" />
      </span>
      <span className="leading-6">{label}</span>
    </li>
  )
}

function RelatedListingCard({ post }: { post: SitePost }) {
  const image = getImages(post)[0]
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'city', 'address'])
  const category = categoryOf(post, 'Marketplace')
  const href = `/classified/${post.slug}`
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] transition duration-500 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--tk-raised)]">
        {image ? (
          <img
            src={image}
            alt=""
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-7 w-7 text-[var(--tk-muted)]" />
          </div>
        )}
        {price ? (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-xs font-semibold text-[var(--tk-text)]">
            {price}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">{category}</p>
        <h3 className="editable-display mt-2 line-clamp-2 text-base font-medium leading-snug tracking-[-0.02em]">
          {post.title}
        </h3>
        {location ? (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--tk-muted)]">
            <MapPin className="h-3.5 w-3.5" /> {location}
          </p>
        ) : null}
      </div>
    </Link>
  )
}

/* ================================================================== *
 *                          PROFILE DETAIL                            *
 *  Magazine feature style. Intro band with pull quote + inset avatar *
 *  circle, split body (narrative + timeline + their listings grid,   *
 *  stats/contact/interests sidebar). No back link. No related strip. *
 * ================================================================== */
function ProfileDetail({ post }: { post: SitePost }) {
  const images = getImages(post)
  const avatar = images[0]
  const cover = images[1] || images[0]
  const role = getField(post, ['role', 'designation', 'company'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const location = getField(post, ['location', 'city', 'address'])
  const interests = tagsOf(post)
  const otherContent = images.slice(2, 8)
  const lead = leadText(post) || `Meet ${post.title} — a verified ${marketplaceMemberLabel.toLowerCase().slice(0, -1)} on ${SITE_CONFIG.name}.`
  const initial = getInitial(post)

  const timeline = [
    { label: 'Joined the marketplace', hint: 'Verified identity on record' },
    { label: 'First listing published', hint: 'Reviewed by editors' },
    { label: 'Active on the shelf', hint: 'Responds to buyer inquiries' },
  ]

  const identityRows = [
    role ? { icon: Award, label: 'Role', value: role } : null,
    location ? { icon: MapPin, label: 'Based', value: location } : null,
    website ? { icon: Globe2, label: 'Site', value: website.replace(/^https?:\/\//, ''), href: website, external: true } : null,
    email ? { icon: Mail, label: 'Email', value: email, href: `mailto:${email}` } : null,
    phone ? { icon: Phone, label: 'Phone', value: phone, href: `tel:${phone}` } : null,
  ].filter(Boolean) as Array<{ icon: typeof Award; label: string; value: string; href?: string; external?: boolean }>

  return (
    <>
      {/* Intro band — big pull quote with inset avatar circle */}
      <section className="relative overflow-hidden border-b border-[var(--tk-line)] bg-[var(--slot4-accent-fill)] text-[var(--tk-text)]">
        {cover ? (
          <>
            <img src={cover} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(251,229,126,0.3)_0%,rgba(251,229,126,0.85)_65%,var(--slot4-accent-fill)_100%)]" />
          </>
        ) : null}
        <div className="relative mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10 lg:py-32">
          <EditableReveal index={0} className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-text)]/25 bg-[var(--tk-bg)]/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-text)] backdrop-blur">
                <UserRound className="h-3.5 w-3.5" /> {marketplaceMemberLabel.slice(0, -1)}
              </div>
              <h1 className="editable-display editable-display-h1 mt-8">{post.title}</h1>
              {role ? (
                <p className="mt-4 text-sm font-medium uppercase tracking-[0.24em] text-[var(--tk-text)]/75">{role}</p>
              ) : null}
              <p className="editable-display mt-10 max-w-3xl text-[1.5rem] font-medium leading-[1.3] tracking-[-0.02em] sm:text-[1.85rem]">
                "{lead}"
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {website ? (
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-text)] px-6 py-3 text-sm font-semibold text-[var(--slot4-accent-fill)] transition-colors duration-500 hover:bg-[var(--tk-bg)] hover:text-[var(--tk-text)]"
                  >
                    Visit site <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-text)] px-6 py-3 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
                  >
                    <Mail className="h-4 w-4" /> Reach out
                  </a>
                ) : null}
              </div>
            </div>
            {/* Inset avatar circle */}
            <div className="justify-self-start lg:justify-self-end">
              <div className="flex h-52 w-52 items-center justify-center overflow-hidden rounded-full border-[10px] border-[var(--tk-bg)] bg-[var(--tk-surface)] text-6xl font-medium text-[var(--tk-text)] shadow-[0_25px_60px_rgba(42,41,40,0.2)] sm:h-64 sm:w-64">
                {avatar ? (
                  <img src={avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span>{initial}</span>
                )}
              </div>
            </div>
          </EditableReveal>
        </div>
      </section>

      {/* Split body */}
      <section className="mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-10">
        <EditableReveal index={0} as="article" className="min-w-0">
          {/* Narrative bio */}
          <h2 className="editable-display editable-display-h2">About {post.title.split(/\s+/)[0]}</h2>
          <BodyContent post={post} />

          {/* Activity timeline */}
          <div className="mt-16">
            <h2 className="editable-display editable-display-h2">Timeline on the marketplace</h2>
            <ol className="relative mt-8 grid gap-6 border-l border-[var(--tk-line)] pl-8">
              {timeline.map((step, i) => (
                <li key={step.label} className="relative">
                  <span className="absolute -left-[41px] top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-xs font-semibold text-[var(--tk-text)]">
                    {i + 1}
                  </span>
                  <p className="editable-display text-lg font-medium tracking-[-0.02em]">{step.label}</p>
                  <p className="mt-1 text-sm text-[var(--tk-muted)]">{step.hint}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Their content — real image gallery from post data */}
          {otherContent.length ? (
            <div className="mt-16">
              <h2 className="editable-display editable-display-h2">Their content</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {otherContent.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]"
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Interests / tag chips */}
          {interests.length ? (
            <div className="mt-16">
              <h3 className="editable-display editable-display-h3">Interests</h3>
              <div className="mt-5 flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-2 text-sm font-medium text-[var(--tk-text)]"
                  >
                    <Tag className="h-3.5 w-3.5" /> {interest}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </EditableReveal>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {/* Identity info sidebar */}
          <EditableReveal index={1} as="div">
            <div className="rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Identity</p>
              <h3 className="editable-display mt-4 text-xl font-medium tracking-[-0.02em]">{post.title}</h3>
              <ul className="mt-6 grid gap-3.5 text-sm">
                {identityRows.map((row) => (
                  <li key={row.label}>
                    {row.href ? (
                      <a
                        href={row.href}
                        target={row.external ? '_blank' : undefined}
                        rel={row.external ? 'noreferrer' : undefined}
                        className="flex items-start gap-3 text-[var(--tk-text)] transition hover:text-[var(--tk-muted)]"
                      >
                        <row.icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tk-muted)]">
                            {row.label}
                          </span>
                          <span className="block truncate">{row.value}</span>
                        </span>
                      </a>
                    ) : (
                      <span className="flex items-start gap-3 text-[var(--tk-text)]">
                        <row.icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
                        <span>
                          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tk-muted)]">
                            {row.label}
                          </span>
                          <span className="block">{row.value}</span>
                        </span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </EditableReveal>

          {/* Trust / achievements */}
          <EditableReveal index={2} as="div">
            <div className="rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Trust</p>
              <ul className="mt-5 grid gap-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--tk-text)]" />
                  </span>
                  <span className="leading-6 text-[var(--tk-text)]">Identity verified before public visibility</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                    <Award className="h-3.5 w-3.5 text-[var(--tk-text)]" />
                  </span>
                  <span className="leading-6 text-[var(--tk-text)]">Editorially reviewed for clarity + accuracy</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                    <Check className="h-3.5 w-3.5 text-[var(--tk-text)]" />
                  </span>
                  <span className="leading-6 text-[var(--tk-text)]">Direct-to-member contact — no middlemen</span>
                </li>
              </ul>
            </div>
          </EditableReveal>

          {/* Stats panel */}
          <EditableReveal index={3} as="div">
            <div className="rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--slot4-accent-fill)] p-7 text-[var(--tk-text)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">On the shelf</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <p className="editable-display text-3xl font-medium leading-none tracking-[-0.02em]">{images.length}</p>
                  <p className="mt-2 text-xs">Media items</p>
                </div>
                <div>
                  <p className="editable-display text-3xl font-medium leading-none tracking-[-0.02em]">{interests.length || '—'}</p>
                  <p className="mt-2 text-xs">Interests listed</p>
                </div>
              </div>
            </div>
          </EditableReveal>
        </aside>
      </section>
    </>
  )
}

/* ================================================================== *
 *                        REMAINING TASK VIEWS                        *
 *  Article / Listing / Image / Bookmark / PDF — kept editorial but   *
 *  shorter since the redesign brief centered on classified + profile *
 * ================================================================== */
function ArticleDetail({
  post,
  related,
  comments,
}: {
  post: SitePost
  related: SitePost[]
  comments: Array<{ id: string; name: string; comment: string; createdAt: string }>
}) {
  const images = getImages(post)
  return (
    <>
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <BackLink task="article" />
        <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--tk-muted)]">
          {categoryOf(post, 'Field notes')}
        </p>
        <h1 className="editable-display editable-display-h1 mt-5">{post.title}</h1>
        {images[0] ? (
          <img
            src={images[0]}
            alt=""
            className="mt-10 aspect-[16/9] w-full rounded-[1.5rem] border border-[var(--tk-line)] object-cover"
          />
        ) : null}
        <BodyContent post={post} />
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const logo = images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const mapSrc = mapSrcFor(post)
  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
      <BackLink task="listing" />
      <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_400px]">
        <EditableReveal index={0} as="article" className="min-w-0">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
              {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-12 w-12 text-[var(--tk-muted)]" />}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Directory record</p>
              <h1 className="editable-display editable-display-h1 mt-4">{post.title}</h1>
            </div>
          </div>
          {leadText(post) ? (
            <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p>
          ) : null}
          <BodyContent post={post} />
        </EditableReveal>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {mapSrc ? (
            <div className="overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              <div className="flex items-center gap-2 border-b border-[var(--tk-line)] p-4 text-sm font-medium">
                <MapPin className="h-4 w-4 text-[var(--tk-text)]" /> {address || post.title}
              </div>
              <iframe src={mapSrc} title="Map" loading="lazy" className="h-72 w-full border-0" />
            </div>
          ) : null}
          <ContactAction website={website} phone={phone} email={email} />
        </aside>
      </div>
      <RelatedStrip task="listing" related={related} inline />
    </section>
  )
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <section className="mx-auto max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <BackLink task="image" />
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2">
            {gallery.map((image, index) => (
              <figure key={`${image}-${index}`} className="mb-5 break-inside-avoid overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Gallery</p>
            <h1 className="editable-display editable-display-h1 mt-4">{post.title}</h1>
            {leadText(post) ? <p className="mt-6 text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <BodyContent post={post} compact />
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <BackLink task="sbm" />
        <div className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--slot4-accent-fill)] text-[var(--tk-text)]">
          <Bookmark className="h-7 w-7" />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">Saved resource</p>
        <h1 className="editable-display editable-display-h1 mt-4">{post.title}</h1>
        {leadText(post) ? <p className="mt-6 text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
        {website ? (
          <Link
            href={website}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
          >
            Open resource <ExternalLink className="h-4 w-4" />
          </Link>
        ) : null}
        <BodyContent post={post} />
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return (
    <section className="mx-auto max-w-[var(--editable-container)] px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
      <BackLink task="pdf" />
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <EditableReveal index={0} as="article" className="min-w-0">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.5rem] bg-[var(--slot4-accent-fill)] text-[var(--tk-text)]">
              <FileText className="h-9 w-9" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                {categoryOf(post, 'Document')}
              </p>
              <h1 className="editable-display editable-display-h1 mt-3">{post.title}</h1>
            </div>
          </div>
          <BodyContent post={post} />
          {fileUrl ? (
            <div className="mt-12 overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                <span className="text-sm font-medium">Document preview</span>
                <Link
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-2 text-xs font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
                >
                  Download <Download className="h-4 w-4" />
                </Link>
              </div>
              <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] w-full bg-[var(--tk-raised)]" />
            </div>
          ) : null}
        </EditableReveal>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {fileUrl ? (
            <div className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <p className="text-sm font-medium">Get this document</p>
              <p className="mt-2 text-sm leading-6 text-[var(--tk-muted)]">Open or download the full file in a new tab.</p>
              <Link
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3.5 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
              >
                Download <Download className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
      <RelatedStrip task="pdf" related={related} inline />
    </section>
  )
}

/* --------------------------- Shared building blocks -------------------- */
function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  const publicLabel = task === 'classified' ? classifiedDisplayLabel : taskConfig?.label || 'listings'
  return (
    <Link
      href={taskConfig?.route || '/'}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]"
    >
      <ArrowLeft className="h-4 w-4" /> Back to {publicLabel}
    </Link>
  )
}

function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-6 max-w-none text-[var(--tk-text)] ${compact ? 'text-[15px] leading-7' : 'text-[1.0625rem] leading-8'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function ContactAction({ website, phone, email }: { website?: string; phone?: string; email?: string }) {
  if (!website && !phone && !email) return null
  return (
    <div className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--tk-muted)]">Quick actions</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {website ? (
          <Link
            href={website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-5 py-3 text-sm font-semibold text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
          >
            Website <ExternalLink className="h-4 w-4" />
          </Link>
        ) : null}
        {phone ? (
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-3 text-sm font-semibold text-[var(--tk-text)] transition hover:border-[var(--tk-text)]"
          >
            <Phone className="h-4 w-4" /> Call
          </a>
        ) : null}
        {email ? (
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-3 text-sm font-semibold text-[var(--tk-text)] transition hover:border-[var(--tk-text)]"
          >
            <Mail className="h-4 w-4" /> Email
          </a>
        ) : null}
      </div>
    </div>
  )
}

function RelatedStrip({ task, related, inline = false }: { task: TaskKey; related: SitePost[]; inline?: boolean }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const publicLabel = task === 'classified' ? classifiedDisplayLabel : taskConfig?.label || 'posts'
  const Wrapper = inline ? 'div' : 'section'
  const outerClasses = inline
    ? 'mt-20 border-t border-[var(--tk-line)] pt-16'
    : 'border-t border-[var(--tk-line)] bg-[var(--tk-bg)]'
  return (
    <Wrapper className={outerClasses}>
      <div className={inline ? '' : 'mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10'}>
        <div className="flex items-center justify-between">
          <h2 className="editable-display editable-display-h2">More {publicLabel.toLowerCase()}</h2>
          <Link
            href={taskConfig?.route || '/'}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--tk-text)] transition hover:text-[var(--tk-muted)]"
          >
            Browse all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item, i) => (
            <EditableReveal key={item.id || item.slug} index={i} as="div">
              <RelatedCard task={task} post={item} />
            </EditableReveal>
          ))}
        </div>
      </div>
    </Wrapper>
  )
}

function RelatedCard({ task, post }: { task: TaskKey; post: SitePost }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  const Icon = task === 'sbm' ? Bookmark : task === 'image' ? Camera : task === 'listing' ? Building2 : task === 'profile' ? UserRound : FileText
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon className="h-7 w-7 text-[var(--tk-muted)]" />
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className="editable-display line-clamp-2 text-base font-medium leading-snug tracking-[-0.01em]">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--tk-muted)]">{stripHtml(summaryText(post))}</p>
      </div>
    </Link>
  )
}

void getTaskTheme
