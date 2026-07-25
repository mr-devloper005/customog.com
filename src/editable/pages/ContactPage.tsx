'use client'

import Link from 'next/link'
import { ArrowUpRight, Mail, MapPin, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { classifiedDisplayLabel, marketplaceMemberLabel } from '@/editable/content/global.content'

const lanes = [
  {
    icon: MessageCircle,
    title: 'Support for buyers & sellers',
    body: `Questions about a specific listing, a seller, or your own posts on ${classifiedDisplayLabel}? We answer within one working day.`,
  },
  {
    icon: ShieldCheck,
    title: 'Trust & safety',
    body: `Report a listing, dispute a transaction, or flag suspicious activity. Every ticket is reviewed by a real ${SITE_CONFIG.name} human.`,
  },
  {
    icon: Sparkles,
    title: 'Partnerships & press',
    body: `Sponsorships, category takeovers, editorial spotlights and community programs for ${marketplaceMemberLabel.toLowerCase()}.`,
  },
]

export default function ContactPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Hero */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
            <EditableReveal index={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                <Mail className="h-3.5 w-3.5 text-[var(--slot4-page-text)]" />
                {pagesContent.contact.eyebrow}
              </div>
              <h1 className="editable-display editable-display-h1 mt-8 max-w-4xl">
                {pagesContent.contact.title}
              </h1>
              <p className="mt-8 max-w-2xl text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
                {pagesContent.contact.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        {/* Content */}
        <section className="mx-auto max-w-[var(--editable-container)] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <EditableReveal index={0}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                Reach the right lane
              </p>
              <h2 className="editable-display editable-display-h2 mt-5">
                Tell us what you're working on. We'll route it.
              </h2>
              <div className="mt-10 grid gap-4">
                {lanes.map((lane, i) => (
                  <EditableReveal
                    key={lane.title}
                    index={i + 1}
                    as="div"
                    className="flex items-start gap-5 rounded-[1.5rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-7"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)]">
                      <lane.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="editable-display text-lg font-semibold tracking-[-0.01em]">{lane.title}</h3>
                      <p className="mt-2 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{lane.body}</p>
                    </div>
                  </EditableReveal>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap gap-6 text-sm text-[var(--slot4-muted-text)]">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[var(--slot4-page-text)]" /> Remote-first, worldwide desk
                </span>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <div className="rounded-[1.75rem] border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-8 sm:p-10">
                <h2 className="editable-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  {pagesContent.contact.formTitle}
                </h2>
                <p className="mt-3 text-sm text-[var(--slot4-muted-text)]">
                  A real person on the {SITE_CONFIG.name} team replies to every message.
                </p>
                <div className="mt-8">
                  <EditableContactLeadForm />
                </div>
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* Closing band */}
        <EditableReveal index={0} as="section" className="bg-[var(--slot4-warm)]">
          <div className="mx-auto flex max-w-[var(--editable-container)] flex-col items-start gap-6 px-5 py-20 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-24 lg:px-10">
            <p className="editable-display max-w-2xl text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-4xl">
              Prefer to browse first? Every shelf is one click away.
            </p>
            <Link
              href="/classified"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-7 py-3.5 text-sm font-semibold text-[var(--slot4-accent-fill)] transition duration-500 hover:bg-[var(--slot4-accent-fill)] hover:text-[var(--slot4-page-text)]"
            >
              Browse {classifiedDisplayLabel} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </EditableReveal>
      </main>
    </EditableSiteShell>
  )
}
