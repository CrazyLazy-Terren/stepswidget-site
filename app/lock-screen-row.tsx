'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { lockScreenWidgets, type LockScreenWidget } from './lock-screen-widgets'

/**
 * The Lock Screen accessories, exported from the app (see
 * `scripts/lock-screen-widgets.mjs`), on one Lock Screen. The widget row
 * scrolls through sets the way iOS places them: four circular slots wide,
 * where a rectangular widget takes two. It advances on its own, and can be
 * swiped or picked from the dots.
 */
const wallpaper = 'var(--lock-screen-wallpaper)'

const pages: string[][] = [
  ['chart', 'ring', 'number'],
  ['goalplan', 'progress'],
  ['progress', 'ring', 'number'],
]

/** How long each set stays before the row moves on. */
const INTERVAL_MS = 3500

const byId = new Map<string, LockScreenWidget>(lockScreenWidgets.map((widget) => [widget.id, widget]))

export function LockScreenRow({ className = '' }: { className?: string }) {
  const rowRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const goTo = (index: number) => {
    const row = rowRef.current
    if (row) {
      row.scrollTo({ left: index * row.clientWidth, behavior: 'smooth' })
    }
  }

  // The dot follows the row, however it got there (timer, swipe or dot).
  useEffect(() => {
    const row = rowRef.current
    if (!row) {
      return
    }
    const onScroll = () => setActive(Math.round(row.scrollLeft / row.clientWidth))
    row.addEventListener('scroll', onScroll, { passive: true })
    return () => row.removeEventListener('scroll', onScroll)
  }, [])

  // Advances while on screen, unless the visitor is hovering or prefers less motion.
  useEffect(() => {
    const row = rowRef.current
    if (!row || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    observer.observe(row)
    const timer = window.setInterval(() => {
      if (visible && !document.hidden) {
        goTo((Math.round(row.scrollLeft / row.clientWidth) + 1) % pages.length)
      }
    }, INTERVAL_MS)
    return () => {
      window.clearInterval(timer)
      observer.disconnect()
    }
  }, [paused])

  return (
    <div
      className={`flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-3xl sm:py-10 py-6 text-[var(--lock-screen-fg)] select-none ${className}`.trim()}
      style={{ background: wallpaper }}
      onPointerEnter={(event) => event.pointerType !== 'touch' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}>
      <div aria-hidden="true" className="text-center">
        <p className="mt-0.5 text-sm font-semibold opacity-80 sm:text-base">Tuesday, June 9</p>
        <p className=" text-7xl leading-none font-semibold tracking-tight sm:text-8xl">9:41</p>
      </div>

      <ul
        ref={rowRef}
        className="mt-8 flex w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Lock Screen widgets">
        {pages.map((ids, page) => (
          <li key={page} className="w-full shrink-0 snap-center sm:px-12 px-8" aria-hidden={page !== active}>
            <ul className="grid grid-cols-4 items-center gap-6">
              {ids.map((id) => {
                const widget = byId.get(id)
                if (!widget) {
                  return null
                }
                return (
                  <li key={id} className={widget.family === 'rectangular' ? 'col-span-2' : undefined}>
                    <Image
                      src={widget.src}
                      alt={widget.alt}
                      width={widget.width}
                      height={widget.height}
                      sizes={widget.family === 'rectangular' ? '240px' : '120px'}
                      className="lock-screen-widget h-auto w-full"
                      draggable={false}
                    />
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-center gap-2">
        {pages.map((_, page) => (
          <button
            key={page}
            type="button"
            aria-label={`Show widget set ${page + 1}`}
            aria-current={page === active}
            onClick={() => goTo(page)}
            className={`h-1.5 rounded-full bg-[var(--lock-screen-fg)] transition-all ${page === active ? 'w-5 opacity-90' : 'w-1.5 opacity-35 hover:opacity-65'}`}
          />
        ))}
      </div>
    </div>
  )
}
