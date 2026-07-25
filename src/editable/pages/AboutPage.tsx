import Link from 'next/link'
import { ArrowUpRight, Check, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export default function AboutPage() {
  const values = pagesContent.about.values
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Hero */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto grid max-w-[var(--editable-container)] gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-32">
            <EditableReveal index={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
                {pagesContent.about.badge}
              </div>
              <h1 className="editable-display editable-display-h1 mt-8">
                {pagesContent.about.title}
              </h1>
              <p className="mt-8 max-w-xl text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
                {pagesContent.about.description}
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
                >
                  Talk to the desk <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-page-bg)]"
                >
                  Post a listing
                </Link>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <div className="rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                  Our approach
                </p>
                <ul className="mt-6 grid gap-5 text-[15px] leading-7 text-[var(--slot4-page-text)]">
                  {pagesContent.about.paragraphs.map((paragraph) => (
                    <li key={paragraph} className="flex items-start gap-3">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                        <Check className="h-3 w-3 text-[var(--slot4-page-text)]" />
                      </span>
                      <span>{paragraph}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* Values */}
        <section>
          <div className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
            <EditableReveal index={0} className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                What we care about
              </p>
              <h2 className="editable-display editable-display-h2 mt-5">
                Signal over noise. Always.
              </h2>
            </EditableReveal>
            <div className="mt-16 grid gap-5 md:grid-cols-3">
              {values.map((value, i) => {
                const Icon = i === 0 ? ShieldCheck : i === 1 ? Users : Sparkles
                return (
                  <EditableReveal
                    key={value.title}
                    index={i + 1}
                    as="div"
                    className="rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="editable-display mt-6 text-2xl font-semibold tracking-[-0.02em]">{value.title}</h3>
                    <p className="mt-4 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{value.description}</p>
                  </EditableReveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* Manifesto band */}
        <EditableReveal
          index={0}
          as="section"
          className="border-t border-[var(--editable-border)] bg-[var(--slot4-dark-bg)] text-white"
        >
          <div className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
            <p className="editable-display max-w-4xl text-3xl font-medium leading-[1.2] tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
              {SITE_CONFIG.name} exists because most marketplaces waste your time. We build the opposite of that —
              one curated shelf at a time.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-page-text)] transition duration-500 hover:bg-white"
              >
                Contact us <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </EditableReveal>
      </main>
    </EditableSiteShell>
  )
}
