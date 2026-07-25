'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  ImageIcon,
  Lock,
  PackagePlus,
  Send,
  Sparkles,
} from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import {
  classifiedDisplayLabel,
  isUiHiddenTask,
  marketplaceMemberLabel,
} from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Sparkles,
  classified: PackagePlus,
  image: ImageIcon,
  sbm: FileText,
  pdf: FileText,
}

const fieldClass =
  'w-full rounded-[1rem] border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3.5 text-[15px] font-medium text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-page-text)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

const publicTaskLabel = (key: TaskKey, fallback: string) =>
  key === 'classified' ? `${classifiedDisplayLabel} listing` : fallback

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  // Hide the profile picker option — profile isn't a public "create" surface here.
  const enabledTasks = useMemo(
    () => SITE_CONFIG.tasks.filter((task) => task.enabled && !isUiHiddenTask(task.key)),
    [],
  )
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'classified') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTask = enabledTasks.find((item) => item.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
          <section className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
            <EditableReveal
              index={0}
              className="grid gap-10 rounded-[2rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8 md:grid-cols-[0.9fr_1.1fr] md:p-14"
            >
              <div className="flex min-h-64 items-center justify-center rounded-[1.5rem] bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)]">
                <Lock className="h-16 w-16" />
              </div>
              <div className="self-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                  {pagesContent.create.locked.badge}
                </div>
                <h1 className="editable-display editable-display-h1 mt-6">
                  {pagesContent.create.locked.title}
                </h1>
                <p className="mt-6 max-w-xl text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
                  {pagesContent.create.locked.description}
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
                  >
                    Sign in <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-6 py-3 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)]"
                  >
                    Join {SITE_CONFIG.name}
                  </Link>
                </div>
              </div>
            </EditableReveal>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <EditableReveal index={0} className="mb-14 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              <PackagePlus className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
              {pagesContent.create.hero.badge}
            </div>
            <h1 className="editable-display editable-display-h1 mt-6">
              {pagesContent.create.hero.title}
            </h1>
            <p className="mt-8 max-w-2xl text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
              {pagesContent.create.hero.description}
            </p>
          </EditableReveal>

          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <EditableReveal index={1} as="aside">
              <div className="rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                  Choose the shelf
                </p>
                <div className="mt-6 grid gap-3">
                  {enabledTasks.map((item) => {
                    const Icon = taskIcon[item.key] || FileText
                    const active = item.key === task
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setTask(item.key)}
                        className={`flex items-start gap-4 rounded-[1.25rem] border p-5 text-left transition duration-500 ${
                          active
                            ? 'border-transparent bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)]'
                            : 'border-[var(--editable-border)] bg-[var(--slot4-page-bg)] hover:border-[var(--slot4-page-text)]'
                        }`}
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[var(--slot4-page-text)] text-[var(--slot4-accent-fill)]' : 'bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)]'}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">{publicTaskLabel(item.key as TaskKey, item.label)}</span>
                          <span className="mt-1 block text-xs text-[var(--slot4-muted-text)]">
                            {item.description}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="mt-6 rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] p-6 text-sm leading-6 text-[var(--slot4-muted-text)]">
                Posting as{' '}
                <span className="font-semibold text-[var(--slot4-page-text)]">{session.name}</span>. All
                {' '}{marketplaceMemberLabel.toLowerCase()} are verified before their first listing goes live.
              </div>
            </EditableReveal>

            <EditableReveal index={2} as="form">
              <form onSubmit={submit} className="rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                      New {publicTaskLabel(task, activeTask?.label || 'post').toLowerCase()}
                    </p>
                    <h2 className="editable-display mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                      {pagesContent.create.formTitle}
                    </h2>
                  </div>
                </div>

                <div className="mt-8 grid gap-4">
                  <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Listing title" required />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" />
                    <input className={fieldClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Website or source URL" />
                  </div>
                  <input className={fieldClass} value={image} onChange={(event) => setImage(event.target.value)} placeholder="Featured image URL" />
                  <textarea className={`${fieldClass} min-h-24`} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Short summary" required />
                  <textarea className={`${fieldClass} min-h-48`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Details, condition, price, contact channels" required />
                </div>

                {created ? (
                  <div className="mt-6 flex items-start gap-3 rounded-[1.25rem] border border-[var(--slot4-page-text)] bg-[var(--slot4-accent-fill)] p-5 text-[var(--slot4-page-text)]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">{pagesContent.create.successTitle}</p>
                      <p className="mt-1 text-sm">{created.title}</p>
                    </div>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
                >
                  <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
                </button>
              </form>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
