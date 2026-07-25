import Link from 'next/link'
import {
  ArrowUpRight,
  ChevronDown,
  Grid3x3,
  LayoutGrid,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  UserRound,
} from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import {
  classifiedDisplayLabel,
  marketplaceMemberLabel,
} from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

/* ------------------------------ helpers ------------------------------ */
const getContent = (post: SitePost) =>
  post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media)
    ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const images = Array.isArray(content.images)
    ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url))
    : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  const avatar = asText(content.avatar)
  const cover = asText(content.cover)
  return [
    ...media,
    ...images,
    ...(isUrl(image) ? [image] : []),
    ...(isUrl(logo) ? [logo] : []),
    ...(isUrl(avatar) ? [avatar] : []),
    ...(isUrl(cover) ? [cover] : []),
  ]
    .filter(Boolean)
    .slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) =>
  asText(getContent(post).category) || post.tags?.[0] || fallback

const stripHtml = (value: string) =>
  value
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

const getSummary = (post: SitePost) =>
  stripHtml(
    post.summary ||
      asText(getContent(post).description) ||
      asText(getContent(post).excerpt) ||
      asText(getContent(post).body),
  )

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getInitial = (post: SitePost) => (post.title || '?').trim().charAt(0).toUpperCase() || '?'

function pageHref(basePath: string, category: string, page: number, extras: Record<string, string> = {}) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  Object.entries(extras).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

/* ------------------------------ route entry ------------------------------ */
export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return (
    <TaskArchiveView
      task={task}
      posts={posts}
      pagination={pagination}
      category={category}
      basePath={basePath || taskConfig?.route || `/${task}`}
    />
  )
}

/* ------------------------------ dispatcher ------------------------------ */
export function TaskArchiveView({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  return (
    <EditableSiteShell>
      <main
        style={taskThemeStyle(task)}
        className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]"
      >
        {task === 'classified' ? (
          <ClassifiedArchiveView posts={posts} pagination={pagination} category={category} basePath={basePath} />
        ) : task === 'profile' ? (
          <ProfileArchiveView posts={posts} pagination={pagination} category={category} basePath={basePath} />
        ) : (
          <GenericArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath} />
        )}
      </main>
    </EditableSiteShell>
  )
}

/* ================================================================== *
 *                        CLASSIFIED ARCHIVE                          *
 *  Split editorial hero, sticky filter ribbon, featured shelf row +  *
 *  main grid, category spotlight band, seller-neutral trust section, *
 *  editorial FAQ, pagination.                                        *
 * ================================================================== */
function ClassifiedArchiveView({
  posts,
  pagination,
  category,
  basePath,
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const page = pagination.page || 1
  const categoryLabel =
    category === 'all'
      ? 'Every category'
      : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category
  const [feature, secondary, ...rest] = posts
  const stats = summarizeShelf(posts)
  const shelfCategories = pickCategoriesFromPosts(posts)
  const activeCategorySlugs = new Set<string>()
  posts.forEach((p) => {
    const cat = getCategory(p, '').toLowerCase()
    const match = CATEGORY_OPTIONS.find((c) => c.name.toLowerCase() === cat || c.slug === cat)
    if (match) activeCategorySlugs.add(match.slug)
  })

  return (
    <>
      {/* Split editorial hero */}
      <header className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[var(--tk-glow)] blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-40 h-96 w-96 rounded-full bg-[var(--tk-glow)] opacity-60 blur-3xl" />
        <div className="relative mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-32">
          <EditableReveal index={0}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--tk-text)]" />
              {classifiedDisplayLabel} · {categoryLabel}
            </div>
            <h1 className="editable-display editable-display-h1 mt-8 max-w-4xl">
              {category === 'all' ? (
                <>
                  Curated finds.{' '}
                  <em className="not-italic underline decoration-[var(--slot4-accent-fill)] decoration-[10px] underline-offset-[8px]">
                    Zero filler.
                  </em>
                </>
              ) : (
                <>
                  {categoryLabel}{' '}
                  <em className="not-italic underline decoration-[var(--slot4-accent-fill)] decoration-[10px] underline-offset-[8px]">
                    on the shelf.
                  </em>
                </>
              )}
            </h1>
            <p className="mt-8 max-w-xl text-[1.125rem] leading-[1.6] text-[var(--tk-muted)]">
              Every listing on {classifiedDisplayLabel} is placed by a verified {marketplaceMemberLabel.toLowerCase()}{' '}
              and organized into a curated category shelf. Price, condition and contact channels are visible upfront.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[var(--tk-muted)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--tk-text)]" /> Verified {marketplaceMemberLabel.toLowerCase()}
              </span>
              <span className="inline-flex items-center gap-2">
                <Package className="h-4 w-4 text-[var(--tk-text)]" />
                <span>
                  <span className="font-semibold text-[var(--tk-text)]">{pagination.total || posts.length}</span> live listings
                </span>
              </span>
            </div>
          </EditableReveal>

          {/* Live stat card — replaces filter form (which now lives in sticky ribbon). */}
          <EditableReveal index={1}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  Live listings
                </p>
                <p className="editable-display mt-4 text-[2.5rem] font-medium leading-none tracking-[-0.02em]">
                  {pagination.total || posts.length}
                </p>
                <p className="mt-3 text-xs text-[var(--tk-muted)]">Verified & editorially reviewed</p>
              </div>
              <div className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                  Categories
                </p>
                <p className="editable-display mt-4 text-[2.5rem] font-medium leading-none tracking-[-0.02em]">
                  {stats.categoryCount}
                </p>
                <p className="mt-3 text-xs text-[var(--tk-muted)]">Curated shelves currently active</p>
              </div>
              <div className="rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--slot4-accent-fill)] p-6 text-[var(--tk-text)] sm:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">Price band</p>
                <p className="editable-display mt-4 text-[2.5rem] font-medium leading-none tracking-[-0.02em]">
                  {stats.priceBand}
                </p>
                <p className="mt-3 text-xs opacity-75">
                  {stats.priceCount ? `${stats.priceCount} priced listings on the shelf` : 'Prices visible on every listing'}
                </p>
              </div>
            </div>
          </EditableReveal>
        </div>
      </header>

      {/* Sticky filter ribbon */}
      <div className="sticky top-[76px] z-30 border-y border-[var(--tk-line)] bg-[var(--tk-bg)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[var(--editable-container)] flex-col gap-5 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="-mx-1 flex snap-x gap-2 overflow-x-auto pb-1 pl-1 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <CategoryChip
              label="All"
              href={pageHref(basePath, '', 1)}
              active={category === 'all' || !category}
            />
            {CATEGORY_OPTIONS.filter((item) => activeCategorySlugs.has(item.slug))
              .slice(0, 14)
              .map((cat) => (
                <CategoryChip
                  key={cat.slug}
                  label={cat.name}
                  href={pageHref(basePath, cat.slug, 1)}
                  active={category === cat.slug}
                />
              ))}
            {CATEGORY_OPTIONS.filter((item) => !activeCategorySlugs.has(item.slug))
              .slice(0, 6)
              .map((cat) => (
                <CategoryChip
                  key={cat.slug}
                  label={cat.name}
                  href={pageHref(basePath, cat.slug, 1)}
                  active={category === cat.slug}
                  dim
                />
              ))}
          </div>
          <form action={basePath} className="flex items-center gap-3">
            <div className="relative">
              <select
                name="category"
                defaultValue={category}
                className="h-11 appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] pl-5 pr-11 text-sm font-medium text-[var(--tk-text)] outline-none transition focus:border-[var(--tk-text)]"
                aria-label="Filter by category"
              >
                <option value="all">Every category</option>
                {CATEGORY_OPTIONS.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
            </div>
            <button className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] px-6 text-sm font-medium text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]">
              Apply
            </button>
          </form>
        </div>
      </div>

      {/* Featured shelf row + main grid */}
      <section className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        {posts.length ? (
          <>
            {feature ? (
              <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                <EditableReveal index={0} as="div">
                  <FeaturedFindCard post={feature} href={`${basePath}/${feature.slug}`} tone="dark" />
                </EditableReveal>
                {secondary ? (
                  <EditableReveal index={1} as="div">
                    <FeaturedFindCard post={secondary} href={`${basePath}/${secondary.slug}`} tone="light" />
                  </EditableReveal>
                ) : null}
              </div>
            ) : null}

            {rest.length ? (
              <>
                <div className="mt-16 flex items-end justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                      All listings
                    </p>
                    <h2 className="editable-display editable-display-h2 mt-4">
                      Browse the whole shelf
                    </h2>
                  </div>
                  <span className="hidden text-sm text-[var(--tk-muted)] sm:inline-flex sm:items-center sm:gap-2">
                    <LayoutGrid className="h-4 w-4" /> Grid view
                  </span>
                </div>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post, i) => (
                    <EditableReveal key={post.id || post.slug} index={i} as="div">
                      <ClassifiedGridCard post={post} href={`${basePath}/${post.slug}`} />
                    </EditableReveal>
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : (
          <div className="mx-auto max-w-xl rounded-[1.75rem] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-10 py-20 text-center">
            <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
            <h2 className="editable-display editable-display-h2 mt-6">Nothing on this shelf yet</h2>
            <p className="mt-4 text-[15px] leading-7 text-[var(--tk-muted)]">
              Try another category, or check back after {marketplaceMemberLabel.toLowerCase()} post their next round of listings.
            </p>
          </div>
        )}

        {/* Pagination */}
        {posts.length ? (
          <nav className="mt-16 flex items-center justify-center gap-3 text-sm">
            {pagination.hasPrevPage ? (
              <Link
                href={pageHref(basePath, category, page - 1)}
                className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium transition hover:border-[var(--tk-text)]"
              >
                Previous
              </Link>
            ) : null}
            <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium text-[var(--tk-muted)]">
              Page {page} of {pagination.totalPages || 1}
            </span>
            {pagination.hasNextPage ? (
              <Link
                href={pageHref(basePath, category, page + 1)}
                className="rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 font-medium text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
              >
                Next
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>

      {/* Category spotlight band — auto-generated from real feed */}
      {shelfCategories.length ? (
        <section className="border-t border-[var(--tk-line)] bg-[var(--tk-surface)]">
          <div className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
            <EditableReveal index={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                  Shelves in this feed
                </p>
                <h2 className="editable-display editable-display-h2 mt-5">
                  Jump into a nearby category.
                </h2>
              </div>
              <Link
                href={basePath}
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--tk-text)] transition hover:text-[var(--tk-muted)]"
              >
                Reset filters <ArrowUpRight className="h-4 w-4" />
              </Link>
            </EditableReveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {shelfCategories.map((cat, i) => (
                <EditableReveal key={cat.slug} index={i + 1} as="div">
                  <Link
                    href={pageHref(basePath, cat.slug, 1)}
                    className="group flex h-full flex-col justify-between rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-bg)] p-6 transition duration-500 hover:-translate-y-1 hover:border-[var(--tk-text)]"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                        Category
                      </p>
                      <h3 className="editable-display mt-3 text-xl font-medium tracking-[-0.02em]">
                        {cat.name}
                      </h3>
                    </div>
                    <div className="mt-8 flex items-end justify-between">
                      <span className="editable-display text-3xl font-medium tracking-[-0.02em]">
                        {cat.count}
                      </span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--tk-text)] transition duration-500 group-hover:bg-[var(--tk-text)] group-hover:text-[var(--slot4-accent-fill)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Editorial FAQ */}
      <section className="bg-[var(--tk-bg)]">
        <div className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
            <EditableReveal index={0}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                Before you browse
              </p>
              <h2 className="editable-display editable-display-h2 mt-5">Buyer's field guide.</h2>
              <p className="mt-6 max-w-md text-[15px] leading-7 text-[var(--tk-muted)]">
                Everything a first-time buyer on {classifiedDisplayLabel} usually wants to know before making the call.
              </p>
            </EditableReveal>
            <div>
              {[
                {
                  q: 'How are prices set on the shelf?',
                  a: `Sellers set their own price and it's visible upfront on every card. If a listing shows "Open offer", the seller is inviting a conversation instead of naming a fixed number.`,
                },
                {
                  q: 'Do I contact the seller directly?',
                  a: `Yes. Every listing links you straight to the seller via phone, email or website — whichever channel they chose. Nothing runs through ${classifiedDisplayLabel}.`,
                },
                {
                  q: 'How do I know condition and details are accurate?',
                  a: `Every ${marketplaceMemberLabel.toLowerCase().slice(0, -1)} is verified before their first listing goes live, and every listing gets an editorial pass for condition, category and clarity.`,
                },
                {
                  q: 'Can I filter by location?',
                  a: 'Yes — location is shown on every card that carries it. Use the search page to filter by geography across the whole marketplace.',
                },
              ].map((item, i) => (
                <EditableReveal
                  key={item.q}
                  index={i + 1}
                  as="details"
                  className="group border-b border-[var(--tk-line)] py-6 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-start justify-between gap-6">
                    <span className="editable-display text-xl font-medium leading-snug tracking-[-0.02em] text-[var(--tk-text)] sm:text-2xl">
                      {item.q}
                    </span>
                    <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] text-[var(--tk-text)] transition group-open:rotate-180 group-open:bg-[var(--slot4-accent-fill)]">
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[var(--tk-muted)]">{item.a}</p>
                </EditableReveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/* -------- Classified subcomponents -------- */
function CategoryChip({ label, href, active, dim = false }: { label: string; href: string; active: boolean; dim?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 snap-start items-center rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors duration-300 ${
        active
          ? 'border-transparent bg-[var(--tk-text)] text-[var(--slot4-accent-fill)]'
          : dim
            ? 'border-[var(--tk-line)] bg-transparent text-[var(--tk-muted)] hover:bg-[var(--tk-surface)] hover:text-[var(--tk-text)]'
            : 'border-[var(--tk-line)] bg-[var(--tk-surface)] text-[var(--tk-text)] hover:bg-[var(--slot4-accent-fill)]'
      }`}
    >
      {label}
    </Link>
  )
}

function FeaturedFindCard({ post, href, tone }: { post: SitePost; href: string; tone: 'dark' | 'light' }) {
  const image = getImage(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const category = getCategory(post, 'Marketplace')

  if (tone === 'dark') {
    return (
      <Link
        href={href}
        className="group relative block h-full min-h-[520px] overflow-hidden rounded-[2rem] bg-[var(--slot4-dark-bg)] text-white lg:min-h-[620px]"
      >
        <img
          src={image}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-700 group-hover:opacity-80"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(42,41,40,0.1),rgba(42,41,40,0.88))]" />
        <div className="relative flex h-full flex-col justify-between p-8 sm:p-10">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-page-text)]">
              <Sparkles className="h-3.5 w-3.5" /> Editor's pick
            </span>
            <span className="rounded-full border border-white/25 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85">
              {category}
            </span>
          </div>
          <div className="mt-auto">
            <h3 className="editable-display editable-display-h2 max-w-2xl text-white">{post.title}</h3>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-white/75 sm:text-base">
              {getSummary(post).slice(0, 220)}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {price ? (
                <span className="rounded-full bg-[var(--slot4-accent-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--slot4-page-text)]">
                  {price}
                </span>
              ) : null}
              {condition ? (
                <span className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
                  {condition}
                </span>
              ) : null}
              {location ? (
                <span className="inline-flex items-center gap-2 text-sm text-white/75">
                  <MapPin className="h-4 w-4" /> {location}
                </span>
              ) : null}
              <span className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-white">
                View listing <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  // Light editorial variant — image left, meta stack right.
  return (
    <Link
      href={href}
      className="group flex h-full min-h-[520px] flex-col overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--slot4-accent-fill)] text-[var(--tk-text)] lg:min-h-[620px]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--tk-raised)] lg:aspect-auto lg:flex-1">
        <img
          src={image}
          alt={post.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-5 p-8">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--tk-text)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-accent-fill)]">
            Fresh drop
          </span>
          <span className="rounded-full border border-[var(--tk-text)]/25 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em]">
            {category}
          </span>
        </div>
        <h3 className="editable-display text-2xl font-medium leading-snug tracking-[-0.02em] sm:text-[1.75rem]">
          {post.title}
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          {price ? <span className="editable-display text-2xl font-medium tracking-[-0.02em]">{price}</span> : null}
          {location ? (
            <span className="inline-flex items-center gap-1.5 text-sm">
              <MapPin className="h-4 w-4" /> {location}
            </span>
          ) : null}
          <span className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium">
            Open <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function ClassifiedGridCard({ post, href }: { post: SitePost; href: string }) {
  const image = getImage(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const category = getCategory(post, 'Marketplace')
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--tk-raised)]">
        <img
          src={image}
          alt={post.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        {price ? (
          <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3.5 py-1.5 text-sm font-semibold text-[var(--tk-text)]">
            {price}
          </span>
        ) : null}
        {condition ? (
          <span className="absolute right-4 top-4 rounded-full bg-[var(--tk-bg)]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-text)] backdrop-blur">
            {condition}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
          <Tag className="h-3.5 w-3.5" /> {category}
        </div>
        <h3 className="editable-display mt-3 line-clamp-2 text-[1.25rem] font-medium leading-snug tracking-[-0.02em]">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-6 flex items-end justify-between gap-3 border-t border-[var(--tk-line)] pt-5">
          {location ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--tk-muted)]">
              <MapPin className="h-3.5 w-3.5" /> {location}
            </span>
          ) : (
            <span className="text-xs text-[var(--tk-muted)]">Details inside</span>
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-text)]">
            View <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function summarizeShelf(posts: SitePost[]) {
  const categoryCount = new Set(posts.map((p) => getCategory(p, '')).filter(Boolean)).size
  const numericPrices: number[] = []
  posts.forEach((p) => {
    const raw = getField(p, ['price', 'amount', 'budget'])
    if (!raw) return
    const match = raw.match(/(\d{1,3}(?:[,.\s]\d{3})+|\d+)(?:[.,](\d+))?/)
    if (!match) return
    const numString = match[0].replace(/[^\d.,]/g, '').replace(/,/g, '')
    const num = Number(numString)
    if (Number.isFinite(num) && num > 0) numericPrices.push(num)
  })
  if (!numericPrices.length) {
    return { categoryCount, priceCount: 0, priceBand: 'On request' }
  }
  numericPrices.sort((a, b) => a - b)
  const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : `${Math.round(n)}`)
  return {
    categoryCount,
    priceCount: numericPrices.length,
    priceBand: `${fmt(numericPrices[0])}–${fmt(numericPrices[numericPrices.length - 1])}`,
  }
}

function pickCategoriesFromPosts(posts: SitePost[]) {
  const map = new Map<string, { slug: string; name: string; count: number }>()
  posts.forEach((p) => {
    const raw = getCategory(p, '').trim()
    if (!raw) return
    const lower = raw.toLowerCase()
    const match = CATEGORY_OPTIONS.find((c) => c.name.toLowerCase() === lower || c.slug === lower)
    const slug = match?.slug || lower.replace(/\s+/g, '-')
    const name = match?.name || raw
    const existing = map.get(slug)
    if (existing) existing.count += 1
    else map.set(slug, { slug, name, count: 1 })
  })
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

/* ================================================================== *
 *                          PROFILE ARCHIVE                           *
 *  Direct-URL only. Never linked from the public UI. Directory-style *
 *  hero + role chips filter + portrait grid + pagination.            *
 * ================================================================== */
function ProfileArchiveView({
  posts,
  pagination,
  category,
  basePath,
}: {
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const page = pagination.page || 1
  const roles = pickRolesFromPosts(posts)
  const feature = posts[0]

  return (
    <>
      <header className="relative overflow-hidden border-b border-[var(--tk-line)]">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[var(--tk-glow)] blur-3xl" />
        <div className="relative mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-32">
          <EditableReveal index={0}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
              <UserRound className="h-3.5 w-3.5 text-[var(--tk-text)]" />
              Directory
            </div>
            <h1 className="editable-display editable-display-h1 mt-8">
              The people behind{' '}
              <em className="not-italic underline decoration-[var(--slot4-accent-fill)] decoration-[10px] underline-offset-[8px]">
                the shelf
              </em>
              .
            </h1>
            <p className="mt-8 max-w-xl text-[1.125rem] leading-[1.6] text-[var(--tk-muted)]">
              A working directory of members active on the marketplace. Each identity is verified before it appears here.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[var(--tk-muted)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--tk-text)]" /> Identity verified
              </span>
              <span className="inline-flex items-center gap-2">
                <UserRound className="h-4 w-4 text-[var(--tk-text)]" />
                <span>
                  <span className="font-semibold text-[var(--tk-text)]">{pagination.total || posts.length}</span> members listed
                </span>
              </span>
            </div>
          </EditableReveal>

          {feature ? (
            <EditableReveal index={1}>
              <ProfileSpotlightCard post={feature} href={`${basePath}/${feature.slug}`} />
            </EditableReveal>
          ) : null}
        </div>
      </header>

      {/* Role filter ribbon */}
      {roles.length ? (
        <div className="border-b border-[var(--tk-line)] bg-[var(--tk-bg)]">
          <div className="mx-auto flex max-w-[var(--editable-container)] items-center gap-3 overflow-x-auto px-5 py-4 sm:px-8 lg:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 pr-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
              Roles
            </span>
            {roles.map((role) => (
              <span
                key={role.label}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-1.5 text-[13px] font-medium text-[var(--tk-text)]"
              >
                {role.label}
                <span className="rounded-full bg-[var(--slot4-accent-fill)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tk-text)]">
                  {role.count}
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Portrait grid — masonry-ish with alternating sizes */}
      <section className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        {posts.length ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(1).map((post, i) => (
                <EditableReveal key={post.id || post.slug} index={i} as="div">
                  <ProfileDirectoryCard post={post} href={`${basePath}/${post.slug}`} variant={i % 5 === 0 ? 'portrait' : 'compact'} />
                </EditableReveal>
              ))}
            </div>

            <nav className="mt-16 flex items-center justify-center gap-3 text-sm">
              {pagination.hasPrevPage ? (
                <Link
                  href={pageHref(basePath, category, page - 1)}
                  className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium transition hover:border-[var(--tk-text)]"
                >
                  Previous
                </Link>
              ) : null}
              <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium text-[var(--tk-muted)]">
                Page {page} of {pagination.totalPages || 1}
              </span>
              {pagination.hasNextPage ? (
                <Link
                  href={pageHref(basePath, category, page + 1)}
                  className="rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 font-medium text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
                >
                  Next
                </Link>
              ) : null}
            </nav>
          </>
        ) : (
          <div className="mx-auto max-w-xl rounded-[1.75rem] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-10 py-20 text-center">
            <UserRound className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
            <h2 className="editable-display editable-display-h2 mt-6">No members to list yet</h2>
            <p className="mt-4 text-[15px] leading-7 text-[var(--tk-muted)]">
              The directory will fill as new members complete verification.
            </p>
          </div>
        )}
      </section>
    </>
  )
}

function ProfileSpotlightCard({ post, href }: { post: SitePost; href: string }) {
  const images = getImages(post)
  const avatar = images[0]
  const cover = images[1]
  const role = getField(post, ['role', 'designation', 'company'])
  const location = getField(post, ['location', 'city', 'address'])
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-[2rem] border border-[var(--tk-line)] bg-[var(--slot4-accent-fill)] text-[var(--tk-text)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {cover || avatar ? (
          <img src={cover || avatar} alt="" className="h-full w-full object-cover opacity-70" />
        ) : null}
        <div className="absolute inset-x-6 bottom-6 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--tk-bg)] bg-[var(--tk-surface)] text-lg font-medium">
            {avatar ? (
              <img src={avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>{getInitial(post)}</span>
            )}
          </div>
          <div className="rounded-full bg-[var(--tk-text)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-accent-fill)]">
            Spotlight
          </div>
        </div>
      </div>
      <div className="p-8">
        <h2 className="editable-display text-2xl font-medium leading-snug tracking-[-0.02em] sm:text-[1.75rem]">
          {post.title}
        </h2>
        {role ? <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em]">{role}</p> : null}
        {location ? (
          <p className="mt-4 inline-flex items-center gap-1.5 text-sm">
            <MapPin className="h-4 w-4" /> {location}
          </p>
        ) : null}
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium">
          Open profile <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

function ProfileDirectoryCard({ post, href, variant }: { post: SitePost; href: string; variant: 'portrait' | 'compact' }) {
  const images = getImages(post)
  const avatar = images[0]
  const role = getField(post, ['role', 'designation', 'company'])
  const location = getField(post, ['location', 'city', 'address'])
  const summary = getSummary(post)

  if (variant === 'portrait') {
    return (
      <Link
        href={href}
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--slot4-dark-bg)] text-white transition duration-500 hover:-translate-y-1"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/40">
          {avatar ? (
            <img src={avatar} alt="" className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl font-medium text-white/70">
              {getInitial(post)}
            </div>
          )}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.85))]" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <h3 className="editable-display text-2xl font-medium leading-tight tracking-[-0.02em]">{post.title}</h3>
            {role ? <p className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-white/80">{role}</p> : null}
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-[1.75rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 transition duration-500 hover:-translate-y-1 hover:border-[var(--tk-text)]"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)] text-lg font-medium text-[var(--tk-text)]">
          {avatar ? (
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <span>{getInitial(post)}</span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="editable-display truncate text-lg font-medium tracking-[-0.02em]">{post.title}</h3>
          {role ? <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--tk-muted)]">{role}</p> : null}
        </div>
      </div>
      {summary ? (
        <p className="mt-5 line-clamp-3 flex-1 text-sm leading-6 text-[var(--tk-muted)]">{summary}</p>
      ) : null}
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-4">
        {location ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--tk-muted)]">
            <MapPin className="h-3.5 w-3.5" /> {location}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--tk-muted)]">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-text)]">
          Open <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

function pickRolesFromPosts(posts: SitePost[]) {
  const map = new Map<string, { label: string; count: number }>()
  posts.forEach((p) => {
    const raw = getField(p, ['role', 'designation', 'company']) || 'Member'
    const label = raw.trim()
    if (!label) return
    const existing = map.get(label.toLowerCase())
    if (existing) existing.count += 1
    else map.set(label.toLowerCase(), { label, count: 1 })
  })
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

/* ================================================================== *
 *                         GENERIC ARCHIVE                            *
 *  Fallback for other tasks (article, listing, image, sbm, pdf).     *
 * ================================================================== */
function GenericArchiveView({
  task,
  posts,
  pagination,
  category,
  basePath,
}: {
  task: TaskKey
  posts: SitePost[]
  pagination: SiteFeedPagination
  category: string
  basePath: string
}) {
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const taskConfig = getTaskConfig(task)
  const label = taskConfig?.label || task
  const categoryLabel =
    category === 'all'
      ? 'Every category'
      : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <>
      <header className="relative overflow-hidden border-b border-[var(--tk-line)]">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[var(--tk-glow)] blur-3xl" />
        <div className="relative mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
          <EditableReveal index={0}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--tk-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--tk-text)]" />
              {theme.kicker}
            </div>
            <h1 className="editable-display editable-display-h1 mt-8">Browse {label.toLowerCase()}.</h1>
            <p className="mt-8 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--tk-muted)]">{theme.note}</p>
            <div className="mt-8 flex items-center gap-3 text-sm text-[var(--tk-muted)]">
              <span>
                <span className="font-semibold text-[var(--tk-text)]">{pagination.total || posts.length}</span> · {categoryLabel}
              </span>
            </div>
          </EditableReveal>
        </div>
      </header>

      <section className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        {posts.length ? (
          task === 'image' ? (
            <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2 xl:columns-3">
              {posts.map((post, i) => {
                const image = getImage(post)
                return (
                  <EditableReveal key={post.id || post.slug} index={i} as="div" className="mb-5 break-inside-avoid">
                    <Link
                      href={`${basePath}/${post.slug}`}
                      className="group block overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1"
                    >
                      <div className={`relative overflow-hidden ${i % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
                        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.68))] opacity-90" />
                        <div className="absolute inset-x-0 bottom-0 p-5">
                          <h2 className="editable-display line-clamp-2 text-lg font-medium leading-snug tracking-[-0.02em] text-white">
                            {post.title}
                          </h2>
                        </div>
                      </div>
                    </Link>
                  </EditableReveal>
                )
              })}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post, i) => (
                <EditableReveal key={post.id || post.slug} index={i} as="div">
                  <Link
                    href={`${basePath}/${post.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
                      <img src={getImage(post)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                        {getCategory(post, label)}
                      </p>
                      <h3 className="editable-display mt-3 line-clamp-2 text-xl font-medium leading-snug tracking-[-0.02em]">
                        {post.title}
                      </h3>
                      <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-text)]">
                        Open <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </EditableReveal>
              ))}
            </div>
          )
        ) : (
          <div className="mx-auto max-w-xl rounded-[1.75rem] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-10 py-20 text-center">
            <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
            <h2 className="editable-display editable-display-h2 mt-6">Nothing here yet</h2>
            <p className="mt-4 text-[15px] leading-7 text-[var(--tk-muted)]">Try a different category.</p>
          </div>
        )}

        {posts.length ? (
          <nav className="mt-16 flex items-center justify-center gap-3 text-sm">
            {pagination.hasPrevPage ? (
              <Link
                href={pageHref(basePath, category, page - 1)}
                className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium transition hover:border-[var(--tk-text)]"
              >
                Previous
              </Link>
            ) : null}
            <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 font-medium text-[var(--tk-muted)]">
              Page {page} of {pagination.totalPages || 1}
            </span>
            {pagination.hasNextPage ? (
              <Link
                href={pageHref(basePath, category, page + 1)}
                className="rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 font-medium text-[var(--tk-text)] transition-colors duration-500 hover:bg-[var(--tk-text)] hover:text-[var(--slot4-accent-fill)]"
              >
                Next
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  )
}

void Grid3x3
