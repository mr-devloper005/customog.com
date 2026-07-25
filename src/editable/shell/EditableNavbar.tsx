'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

// Curated navbar — no task links. Marketplace discovery lives in the footer
// and home. Nav is: logo, About, Contact, search icon → /search, auth actions.
// Mobile mirrors the desktop set exactly.
export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const chromeLinks = [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ]

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-500 ${
        scrolled
          ? 'border-[var(--editable-border)] bg-[var(--slot4-page-bg)]/94 backdrop-blur'
          : 'border-transparent bg-[var(--editable-nav-bg)]'
      }`}
    >
      <nav className="mx-auto flex min-h-[76px] w-full max-w-[var(--editable-container)] items-center gap-6 px-5 sm:px-8 lg:px-10">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[var(--slot4-accent-fill)] transition duration-500 group-hover:rotate-[8deg]">
            <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-10 w-10 object-contain" />
          </span>
          <span className="editable-display text-[1.15rem] font-semibold tracking-[-0.01em]">
            {SITE_CONFIG.name}
          </span>
        </Link>

        <div className="ml-auto hidden items-center gap-8 md:flex">
          {chromeLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors duration-300 ${
                isActive(item.href)
                  ? 'text-[var(--slot4-page-text)]'
                  : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
              }`}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/search"
            aria-label="Search"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] transition duration-500 hover:bg-[var(--slot4-accent-fill)] ${
              isActive('/search') ? 'bg-[var(--slot4-accent-fill)]' : ''
            }`}
          >
            <Search className="h-4 w-4" />
          </Link>

          {session ? (
            <>
              <Link
                href="/create"
                className="inline-flex items-center rounded-full bg-[var(--slot4-accent-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
              >
                Post a listing
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-sm font-medium text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-page-text)]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-page-text)]"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center rounded-full bg-[var(--slot4-accent-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--slot4-on-accent)] transition duration-500 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-accent-fill)]"
              >
                Join {globalContent.site.name}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] text-[var(--slot4-page-text)] md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-6 md:hidden">
          <div className="grid gap-1">
            {chromeLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-2xl px-4 py-3 text-base font-medium transition ${
                  isActive(item.href)
                    ? 'bg-[var(--slot4-accent-fill)] text-[var(--slot4-page-text)]'
                    : 'text-[var(--slot4-page-text)] hover:bg-[var(--slot4-panel-bg)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-base font-medium text-[var(--slot4-page-text)] transition hover:bg-[var(--slot4-panel-bg)]"
            >
              <Search className="h-4 w-4" /> Search
            </Link>
          </div>
          <div className="mt-4 grid gap-3 border-t border-[var(--editable-border)] pt-4">
            {session ? (
              <>
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] px-5 py-3 text-sm font-semibold text-[var(--slot4-on-accent)]"
                >
                  Post a listing
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-left text-sm font-medium text-[var(--slot4-muted-text)]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-full border border-[var(--editable-border-strong)] px-5 py-3 text-sm font-semibold text-[var(--slot4-page-text)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] px-5 py-3 text-sm font-semibold text-[var(--slot4-on-accent)]"
                >
                  Join {globalContent.site.name}
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
