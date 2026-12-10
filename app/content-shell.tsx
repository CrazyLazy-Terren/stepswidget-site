import type { ReactNode } from 'react'
import Link from 'next/link'
import { PageSection, pageGutter } from './page-shell'
import { SiteNav } from './site-nav'

type ContentShellProps = {
  eyebrow: string
  title: string
  description: string
  lang?: 'en' | 'es'
  /**
   * Replaces the standard glow-backed header, for a page whose title sits on
   * its own artwork. It still receives the page's title, so pass that through.
   */
  hero?: ReactNode
  children: ReactNode
}

export function ContentShell({ eyebrow, title, description, hero, children, lang = 'en' }: ContentShellProps) {
  const isEs = lang === 'es'

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--page-bg)] text-[var(--text-strong)] transition-colors duration-300">
      <SiteNav fixed lang={lang} />

      {hero ?? (
        <PageSection paddingY="top">
          <p className="text-md font-bold uppercase tracking-[0.14em] text-[var(--accent-color)]">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--text-strong)] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text-muted)]">{description}</p>
        </PageSection>
      )}

      <PageSection paddingY="bottom">{children}</PageSection>

      <footer className={`border-t border-[color:var(--border)] py-8 ${pageGutter}`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[var(--text-subtle)] sm:flex-row sm:items-center sm:justify-between">
          <Link href={isEs ? '/es' : '/'} className="text-[var(--text-muted)] transition hover:text-[var(--text-strong)]">
            Steps Widget
          </Link>
          <div className="-my-2 flex flex-wrap gap-x-6">
            <Link href="/docs" className="py-2 transition hover:text-[var(--text-strong)]">
              {isEs ? 'Documentación' : 'Docs'}
            </Link>
            <Link href={isEs ? '/es/blog' : '/blog'} className="py-2 transition hover:text-[var(--text-strong)]">
              Blog
            </Link>
            {!isEs && (
              <Link href="/article" className="py-2 transition hover:text-[var(--text-strong)]">
                Articles
              </Link>
            )}
            {!isEs && (
              <Link href="/tools/step-goal-calculator" className="py-2 transition hover:text-[var(--text-strong)]">
                Step goal calculator
              </Link>
            )}
            <Link href="/media" className="py-2 transition hover:text-[var(--text-strong)]">
              {isEs ? 'Medios' : 'Media'}
            </Link>
            <Link href="/privacy" className="py-2 transition hover:text-[var(--text-strong)]">
              {isEs ? 'Privacidad' : 'Privacy'}
            </Link>
            <Link href="/terms" className="py-2 transition hover:text-[var(--text-strong)]">
              {isEs ? 'Términos' : 'Terms'}
            </Link>
            {isEs && (
              <Link href="/" hrefLang="en" lang="en" className="py-2 transition hover:text-[var(--text-strong)]">
                English
              </Link>
            )}
          </div>
        </div>
      </footer>
    </main>
  )
}
