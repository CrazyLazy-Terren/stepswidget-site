'use client'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { PageSection } from '../../page-shell'

/** The fragment is base64url JSON, UTF-8 inside, so a name in any script reads right. */
function senderName(fragment: string): string | null {
  try {
    const bytes = Uint8Array.from(atob(fragment.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const card = JSON.parse(new TextDecoder().decode(bytes)) as { n?: unknown }
    return typeof card.n === 'string' && card.n.trim() ? card.n.trim() : null
  } catch {
    return null
  }
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

// Empty on the server: the fragment exists only in the browser.
function useFragment() {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => ''
  )
}

type InviteHeroProps = {
  eyebrow: string
  title: string
  /** The title once the sender's name is known; `{name}` marks where it goes. */
  titleWithName: string
  description: string
}

export function InviteHero({ eyebrow, title, titleWithName, description }: InviteHeroProps) {
  const fragment = useFragment()
  const name = fragment ? senderName(fragment) : null

  return (
    <PageSection paddingY="top">
      <p className="text-md font-bold uppercase tracking-[0.14em] text-[var(--accent-color)]">{eyebrow}</p>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--text-strong)] sm:text-6xl">
        {name ? titleWithName.replace('{name}', name) : title}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text-muted)]">{description}</p>
    </PageSection>
  )
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall through to execCommand for restricted in-app webviews.
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

type OpenInStepsButtonProps = {
  label: string
  fallbackHint: string
  copyLabel: string
  copiedLabel: string
}

/**
 * Hands the card to the app; only there when the link carried one.
 * If the custom scheme doesn't leave the page (e.g. blocked by an in-app
 * browser), reveal a copy-link fallback so the visitor can open the app manually.
 */
export function OpenInStepsButton({ label, fallbackHint, copyLabel, copiedLabel }: OpenInStepsButtonProps) {
  const fragment = useFragment()
  const [showFallback, setShowFallback] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const cleanupRef = useRef<(() => void) | null>(null)
  const copiedTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      cleanupRef.current?.()
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
    }
  }, [])

  if (!fragment) return null

  function handleOpenClick() {
    cleanupRef.current?.()
    let didLeave = false

    const cancel = () => {
      didLeave = true
      window.clearTimeout(timer)
      removeListeners()
    }
    const onVisibilityChange = () => {
      if (document.hidden) cancel()
    }
    const removeListeners = () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', cancel)
      window.removeEventListener('blur', cancel)
      cleanupRef.current = null
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', cancel)
    window.addEventListener('blur', cancel)

    const timer = window.setTimeout(() => {
      removeListeners()
      if (!didLeave && !document.hidden) {
        setShowFallback(true)
        void copyText(window.location.href).then((ok) => {
          if (ok) {
            setCopyFailed(false)
            setCopied(true)
            if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
            copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2500)
          }
        })
      }
    }, 1200)

    cleanupRef.current = () => {
      window.clearTimeout(timer)
      removeListeners()
    }
  }

  async function handleCopyClick() {
    const ok = await copyText(window.location.href)
    if (ok) {
      setCopyFailed(false)
      setCopied(true)
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2500)
    } else {
      setCopied(false)
      setCopyFailed(true)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <a
        href={`stepsapp://invite#${fragment}`}
        onClick={handleOpenClick}
        className="inline-flex h-12 w-fit items-center rounded-full bg-[var(--text-strong)] px-6 font-semibold text-background transition hover:opacity-90">
        {label}
      </a>
      {showFallback && (
        <>
          <p className="text-sm leading-6 text-[var(--text-muted)]">{fallbackHint}</p>
          <button
            type="button"
            onClick={handleCopyClick}
            className="inline-flex h-10 w-fit cursor-pointer items-center rounded-full border border-[color:var(--border-strong)] bg-[var(--control-bg)] px-4 text-sm font-medium text-[var(--text-strong)] transition hover:bg-[var(--surface-3)]">
            {copied ? copiedLabel : copyLabel}
          </button>
          {copyFailed && (
            <input
              type="text"
              readOnly
              value={window.location.href}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded border border-[color:var(--border-strong)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text-main)]"
            />
          )}
        </>
      )}
    </div>
  )
}
