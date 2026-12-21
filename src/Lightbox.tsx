import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Photo } from './stops'

const base = import.meta.env.BASE_URL
const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

// Full-screen photo viewer. Photos are shown as large as the screen allows but never
// larger than their own pixel size, so they are shrunk to fit and never stretched.
// ← / → step through, Esc or the Close button closes; swipe works on touch screens.
export default function Lightbox({
  photos,
  start,
  label,
  onClose,
}: {
  photos: Photo[]
  start: number
  label: string
  onClose: (index: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(start)
  const indexRef = useRef(start)
  const many = photos.length > 1

  useLayoutEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    const el = track.current
    if (el) el.scrollLeft = start * el.clientWidth
    // showModal doesn't stop the page behind from scrolling, and page scroll drives the map.
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
    }
  }, [start])

  // Keep the current photo in place when the window is resized or rotated.
  useEffect(() => {
    const onResize = () => {
      const el = track.current
      if (el) el.scrollLeft = indexRef.current * el.clientWidth
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    indexRef.current = i
    setIndex(i)
  }
  const go = (dir: -1 | 1) => {
    const el = track.current
    const next = index + dir
    if (el && next >= 0 && next < photos.length) el.scrollTo({ left: next * el.clientWidth, behavior: smooth() })
  }
  const close = () => dialog.current?.close()

  return (
    <dialog
      ref={dialog}
      aria-label={`${label} photos`}
      onClose={() => onClose(indexRef.current)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault() // stop the track's own arrow-key scrolling from doubling up
          go(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      className="fixed inset-0 m-0 flex h-svh max-h-none w-screen max-w-none flex-col border-0 bg-night p-0 text-white backdrop:bg-night"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <p className="min-w-0 truncate text-xs font-semibold uppercase tracking-[0.14em] text-gold">
          {label}
          {many && (
            <span className="ml-2 tabular-nums text-white/60" aria-live="polite">
              {index + 1} / {photos.length}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={close}
          autoFocus
          className="flex shrink-0 items-center gap-2 rounded-full border border-white/30 bg-white/15 py-2 pr-4 pl-3 text-sm font-semibold backdrop-blur transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          Close
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((p, i) => (
            // Clicking the dark area around a photo closes the viewer.
            <div
              key={p.src}
              onClick={(e) => e.target === e.currentTarget && close()}
              className="flex h-full w-full shrink-0 snap-center items-center justify-center px-2 py-1 md:px-20"
            >
              <img
                src={base + p.src}
                alt={p.caption}
                loading={Math.abs(i - start) <= 1 ? 'eager' : 'lazy'}
                draggable={false}
                // No width or height set, so the image keeps its natural size unless it has to shrink.
                className="block max-h-full max-w-full rounded-md object-contain shadow-2xl"
              />
            </div>
          ))}
        </div>
        {many && (
          <>
            <LightboxArrow dir={-1} onClick={() => go(-1)} disabled={index === 0} />
            <LightboxArrow dir={1} onClick={() => go(1)} disabled={index === photos.length - 1} />
          </>
        )}
      </div>

      <p className="mx-auto min-h-[3.5rem] max-w-3xl shrink-0 px-6 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] text-center text-sm italic text-white/75 md:text-base">
        {photos[index]?.caption}
      </p>
    </dialog>
  )
}

function LightboxArrow({ dir, onClick, disabled }: { dir: -1 | 1; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? 'Previous photo' : 'Next photo'}
      className={`absolute top-1/2 ${dir < 0 ? 'left-2 md:left-5' : 'right-2 md:right-5'} grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-night/70 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-0 md:h-12 md:w-12`}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6'} />
      </svg>
    </button>
  )
}
