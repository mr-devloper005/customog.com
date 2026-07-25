import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, LogIn, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import {
  classifiedDisplayLabel,
  marketplaceMemberLabel,
} from '@/editable/content/global.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Sign in', description: pagesContent.auth.login.metadataDescription })
}

const perks = [
  `Save listings from ${classifiedDisplayLabel} to your account`,
  `Message ${marketplaceMemberLabel.toLowerCase()} directly, no middlemen`,
  'Publish new listings in under a minute',
]

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className="mx-auto grid min-h-[calc(100vh-12rem)] max-w-[var(--editable-container)] items-center gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
          <EditableReveal index={0}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              <LogIn className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
              {pagesContent.auth.login.badge}
            </div>
            <h1 className="editable-display editable-display-h1 mt-8">
              {pagesContent.auth.login.title}
            </h1>
            <p className="mt-8 max-w-lg text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
              {pagesContent.auth.login.description}
            </p>
            <ul className="mt-10 grid gap-3 text-[15px] leading-7 text-[var(--slot4-page-text)]">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                    <Check className="h-3 w-3 text-[var(--slot4-page-text)]" />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
          </EditableReveal>

          <EditableReveal index={1}>
            <div className="rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8 sm:p-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" /> {SITE_CONFIG.name}
              </div>
              <h2 className="editable-display mt-3 text-3xl font-semibold tracking-[-0.02em]">
                {pagesContent.auth.login.formTitle}
              </h2>
              <div className="mt-8">
                <EditableLocalLoginForm />
              </div>
              <p className="mt-8 text-sm text-[var(--slot4-muted-text)]">
                New to {SITE_CONFIG.name}?{' '}
                <Link
                  href="/signup"
                  className="font-semibold text-[var(--slot4-page-text)] underline decoration-[var(--slot4-accent-fill)] decoration-2 underline-offset-4 hover:decoration-[var(--slot4-page-text)]"
                >
                  {pagesContent.auth.login.createCta}
                </Link>
              </p>
            </div>
          </EditableReveal>
        </section>
      </main>
    </EditableSiteShell>
  )
}
