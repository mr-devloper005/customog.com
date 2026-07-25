'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent, classifiedDisplayLabel, marketplaceFooterCategories } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableFooter() {
  const year = new Date().getFullYear()
  const { session } = useEditableLocalAuthSession()

  return (
    <footer className="mt-24 bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      <div className="mx-auto w-full max-w-[var(--editable-container)] px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.35fr_1fr_0.85fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)]">
                <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-11 w-11 object-contain" />
              </span>
              <span className="editable-display text-2xl font-semibold tracking-[-0.02em]">{SITE_CONFIG.name}</span>
            </Link>
            <p className="editable-display editable-display-h2 mt-8 max-w-md">
              {globalContent.footer.tagline}
            </p>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/60">{globalContent.footer.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 py-3 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-500 hover:bg-white"
              >
                Post a listing
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition duration-500 hover:border-white hover:bg-white/5"
              >
                Explore {classifiedDisplayLabel}
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/45">
              {globalContent.footer.marketplaceColumn.title}
            </h3>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
              {marketplaceFooterCategories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/classified?category=${category.slug}`}
                    className="group inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-white/85 transition duration-300 hover:text-[var(--slot4-accent-fill)]"
                  >
                    {category.name}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/classified"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--slot4-accent-fill)] transition hover:text-white"
            >
              Browse every category <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-8">
            {globalContent.footer.columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/45">{column.title}</h3>
                <ul className="mt-6 grid gap-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[0.95rem] font-medium text-white/85 transition hover:text-[var(--slot4-accent-fill)]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/45">Account</h3>
              <ul className="mt-6 grid gap-3">
                {session ? (
                  <li>
                    <Link
                      href="/create"
                      className="text-[0.95rem] font-medium text-white/85 transition hover:text-[var(--slot4-accent-fill)]"
                    >
                      Post a listing
                    </Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link
                        href="/login"
                        className="text-[0.95rem] font-medium text-white/85 transition hover:text-[var(--slot4-accent-fill)]"
                      >
                        Sign in
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/signup"
                        className="text-[0.95rem] font-medium text-white/85 transition hover:text-[var(--slot4-accent-fill)]"
                      >
                        Join {SITE_CONFIG.name}
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-white/12 pt-8 text-xs font-medium text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} {SITE_CONFIG.name}. {globalContent.footer.bottomNote}</span>
          <span className="uppercase tracking-[0.24em]">{classifiedDisplayLabel}</span>
        </div>
      </div>
    </footer>
  )
}
