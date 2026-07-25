import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown, MapPin, Search, Sparkles } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { CATEGORY_OPTIONS } from '@/lib/categories'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import {
  classifiedDisplayLabel,
  isUiHiddenTask,
  marketplaceMemberLabel,
} from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => (typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : '')
const getContent = (post: SitePost) => (post.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {})
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? (content.images.find((item) => typeof item === 'string') as string | undefined) : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const compactRaw = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = compactRaw(content[key])
    if (value) return value
  }
  return ''
}
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
      compactRaw(content.description) ||
      compactRaw(content.excerpt) ||
      compactRaw(content.body) ||
      '',
  )
}

// Skip hidden tasks entirely from search results — profile lives at direct URL only.
const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (derivedTask && isUiHiddenTask(derivedTask)) return false
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

const publicTaskLabel = (task: TaskKey | null, fallback: string) =>
  task === 'classified' ? classifiedDisplayLabel : fallback

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = task ? SITE_CONFIG.tasks.find((item) => item.key === task)?.route : undefined
  const href = `${taskRoute || `/${task || 'classified'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const taskLabel = publicTaskLabel(task, SITE_CONFIG.tasks.find((item) => item.key === task)?.label || 'Listing')
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'city', 'address'])

  return (
    <EditableReveal index={index} as="div">
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] transition duration-500 hover:-translate-y-1"
      >
        {image ? (
          <div className="relative aspect-[16/10] overflow-hidden bg-[var(--slot4-media-bg)]">
            <img
              src={image}
              alt=""
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-[var(--slot4-page-bg)]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-page-text)] backdrop-blur">
              {taskLabel}
            </span>
            {price ? (
              <span className="absolute right-4 top-4 rounded-full bg-[var(--slot4-accent-fill)] px-3 py-1 text-xs font-semibold text-[var(--slot4-page-text)]">
                {price}
              </span>
            ) : null}
          </div>
        ) : null}
        <div className="flex flex-1 flex-col p-6">
          {!image ? (
            <span className="inline-flex w-fit rounded-full bg-[var(--slot4-page-text)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--slot4-accent-fill)]">
              {taskLabel}
            </span>
          ) : null}
          <h2 className="editable-display mt-4 line-clamp-2 text-xl font-semibold leading-snug tracking-[-0.02em] text-[var(--slot4-page-text)]">
            {post.title}
          </h2>
          {summary ? (
            <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p>
          ) : null}
          <div className="mt-5 flex items-center justify-between gap-3">
            {location ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--slot4-muted-text)]">
                <MapPin className="h-3.5 w-3.5" /> {location}
              </span>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--slot4-page-text)]">
              Open <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </EditableReveal>
  )
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }>
}) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(
    useMaster ? 1000 : 300,
    useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined,
  )
  // Fall back to mock posts only for tasks that are enabled *and* not hidden — never mock the hidden profile task.
  const posts = feed?.posts?.length
    ? feed.posts
    : useMaster
      ? []
      : SITE_CONFIG.tasks
          .filter((item) => item.enabled && !isUiHiddenTask(item.key))
          .flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const publicTasks = SITE_CONFIG.tasks.filter((item) => item.enabled && !isUiHiddenTask(item.key))

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Hero + search */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
            <EditableReveal index={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
                Search {SITE_CONFIG.name}
              </div>
              <h1 className="editable-display editable-display-h1 mt-8">
                Find the right listing — fast.
              </h1>
              <p className="mt-8 max-w-lg text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
                Search across every live listing in {classifiedDisplayLabel}. Filter by category or shelf and jump straight
                to the seller.
              </p>
            </EditableReveal>

            <EditableReveal index={1}>
              <form
                action="/search"
                className="self-center rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-6 sm:p-8"
              >
                <input type="hidden" name="master" value="1" />
                <label className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                  Search query
                </label>
                <div className="mt-4 flex items-center gap-3 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3.5">
                  <Search className="h-4 w-4 text-[var(--slot4-muted-text)]" />
                  <input
                    name="q"
                    defaultValue={query}
                    placeholder={pagesContent.search.hero.placeholder}
                    className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-[var(--slot4-muted-text)]"
                  />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <select
                      name="category"
                      defaultValue={category}
                      className="h-12 w-full appearance-none rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] pl-5 pr-10 text-sm font-medium outline-none"
                    >
                      <option value="">Every category</option>
                      {CATEGORY_OPTIONS.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                  </div>
                  <div className="relative">
                    <select
                      name="task"
                      defaultValue={task}
                      className="h-12 w-full appearance-none rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] pl-5 pr-10 text-sm font-medium outline-none"
                    >
                      <option value="">Every shelf</option>
                      {publicTasks.map((item) => (
                        <option key={item.key} value={item.key}>
                          {publicTaskLabel(item.key as TaskKey, item.label)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                  </div>
                </div>
                <button
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
                  type="submit"
                >
                  Search {classifiedDisplayLabel}
                </button>
              </form>
            </EditableReveal>
          </div>
        </section>

        {/* Results */}
        <section className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <EditableReveal index={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </p>
              <h2 className="editable-display mt-4 text-3xl font-semibold leading-[1.05] tracking-[-0.02em] sm:text-4xl">
                {query ? `Matches for "${query}"` : pagesContent.search.resultsTitle}
              </h2>
            </div>
            <Link
              href="/classified"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:text-[var(--slot4-muted-text)]"
            >
              Browse {classifiedDisplayLabel} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </EditableReveal>

          {results.length ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => (
                <SearchResultCard key={post.id || post.slug} post={post} index={index} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[1.5rem] border border-dashed border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-14 text-center">
              <p className="editable-display text-2xl font-semibold tracking-[-0.02em]">Nothing matched that search.</p>
              <p className="mt-3 text-sm text-[var(--slot4-muted-text)]">
                Try a different keyword or drop the category filter to see more {marketplaceMemberLabel.toLowerCase()}' listings.
              </p>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
