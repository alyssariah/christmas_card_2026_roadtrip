import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import Scene from './Scene'
import { stops, card, type Photo, type Stop } from './stops'
import { overviewBand, scroll, scrollToScreen } from './scroll'
import Lightbox from './Lightbox'

const base = import.meta.env.BASE_URL

function monthYear(d: string) {
  const [y, m] = d.split('-').map(Number)
  return new Date(y, (m || 1) - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

function Loader() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center">
      <div className="rounded-full bg-white/10 px-4 py-1.5 text-xs tracking-wide text-white/80 backdrop-blur">
        Loading the map… {Math.round(progress)}%
      </div>
    </div>
  )
}

function Slide({ p, current, onOpen, ref }: { p: Photo; current: boolean; onOpen: () => void; ref: (el: HTMLButtonElement | null) => void }) {
  // Portrait shots are letterboxed rather than cropped, so faces aren't cut off.
  const [portrait, setPortrait] = useState(false)
  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      tabIndex={current ? 0 : -1}
      aria-label={`View full screen: ${p.caption}`}
      className="relative w-full shrink-0 snap-center cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
    >
      <img
        src={base + p.src}
        alt=""
        loading="lazy"
        draggable={false}
        onLoad={(e) => setPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)}
        className={`absolute inset-0 h-full w-full ${portrait ? 'bg-black/40 object-contain' : 'object-cover'}`}
      />
    </button>
  )
}

function ArrowButton({ dir, onClick, disabled }: { dir: -1 | 1; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? 'Previous photo' : 'Next photo'}
      className={`absolute top-1/2 ${dir < 0 ? 'left-2' : 'right-2'} grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-night/70 text-white backdrop-blur transition hover:bg-night/90 focus-visible:outline-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-0`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6'} />
      </svg>
    </button>
  )
}

function Gallery({ photos, label }: { photos: Photo[]; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const slides = useRef<(HTMLButtonElement | null)[]>([])
  const [index, setIndex] = useState(0)
  const [viewing, setViewing] = useState<number | null>(null)
  const many = photos.length > 1

  // Leaving the full-screen viewer: show the photo it ended on, and put keyboard focus back on it.
  const closeViewer = (k: number) => {
    setViewing(null)
    const el = track.current
    if (el) el.scrollLeft = k * el.clientWidth
    setIndex(k)
    slides.current[k]?.focus({ preventScroll: true })
  }

  const onScroll = () => {
    const el = track.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  const go = (dir: -1 | 1) => {
    const el = track.current
    if (el) el.scrollTo({ left: (index + dir) * el.clientWidth, behavior: 'smooth' })
  }

  return (
    // `contents` lets the card size the photo and caption separately, so a long caption shrinks the photo.
    <figure className="contents short:flex short:min-h-[168px] short:flex-col">
      <div className="relative flex min-h-[120px] shrink-[1000] flex-col short:min-h-[180px] short:flex-1">
        <div
          ref={track}
          onScroll={onScroll}
          role="group"
          aria-roledescription="carousel"
          aria-label={`${label} photos`}
          className="flex h-[24svh] snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:aspect-[4/3] md:h-auto short:aspect-auto short:h-auto short:flex-1 [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((p, i) => (
            <Slide
              key={p.src}
              p={p}
              current={i === index}
              onOpen={() => setViewing(i)}
              ref={(el) => {
                slides.current[i] = el
              }}
            />
          ))}
        </div>
        <span className="pointer-events-none absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-night/70 text-white/90 backdrop-blur" aria-hidden>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </span>
        {many && (
          <>
            <ArrowButton dir={-1} onClick={() => go(-1)} disabled={index === 0} />
            <ArrowButton dir={1} onClick={() => go(1)} disabled={index === photos.length - 1} />
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-night/70 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/90 backdrop-blur" aria-live="polite">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>
      <figcaption className="mt-2 mb-3 min-h-[2lh] shrink-0 text-sm md:mb-4 short:mb-0 short:text-xs italic text-white/60">{photos[index]?.caption}</figcaption>
      {viewing !== null && <Lightbox photos={photos} start={viewing} label={label} onClose={closeViewer} />}
    </figure>
  )
}

function StopCard({ s, i }: { s: Stop; i: number }) {
  // Never taller than the screen: the photo shrinks first, then the story scrolls inside the card.
  return (
    <article className="flex max-h-[calc(100svh-40px-env(safe-area-inset-bottom))] w-full max-w-md flex-col rounded-2xl border border-white/15 bg-[#0b1733]/80 p-4 shadow-2xl backdrop-blur-md md:p-6 short:grid short:max-w-[64vw] short:grid-cols-[2fr_3fr] short:grid-rows-[auto_minmax(0,1fr)] short:gap-x-4 short:p-4">
      <div className="mb-3 flex shrink-0 items-center short:col-span-2 justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
        <span>
          {s.place}, {s.region}
          {s.date && <span className="text-white/50"> · {monthYear(s.date)}</span>}
        </span>
        <span className="text-white/50">
          Stop {i + 1} / {stops.length}
        </span>
      </div>
      <Gallery photos={s.photos} label={s.title} />
      <div className="min-h-0 overflow-y-auto">
        <h2 className="text-lg font-semibold leading-snug md:text-2xl short:text-lg">{s.title}</h2>
        {s.story && <p className="mt-1.5 text-sm leading-relaxed text-white/85 md:text-base short:text-sm">{s.story}</p>}
      </div>
    </article>
  )
}

export default function App() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      scroll.t = window.scrollY / window.innerHeight
      setActive(Math.min(Math.round(scroll.t), stops.length + 1)) // the letter scrolls on past the closing screen
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const goTo = scrollToScreen
  const last = stops.length + 1
  const letter = useRef<HTMLElement>(null)
  // What the overview map must stay clear of: the titles above it and the buttons below it.
  const introTitle = useRef<HTMLParagraphElement>(null)
  const introButtons = useRef<HTMLDivElement>(null)
  const closingTitle = useRef<HTMLParagraphElement>(null)
  const closingButton = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const GAP = 12 // px of breathing room around the map
    const measure = () => {
      const offset = (el: HTMLElement | null, edge: 'top' | 'bottom') => {
        const section = el?.closest('section')
        if (!el || !section) return null
        const r = el.getBoundingClientRect()
        const sr = section.getBoundingClientRect()
        return (r[edge] - sr.top + (edge === 'bottom' ? GAP : -GAP)) / sr.height
      }
      const tops = [offset(introTitle.current, 'bottom'), offset(closingTitle.current, 'bottom')].filter((v) => v !== null)
      const bottoms = [offset(introButtons.current, 'top'), offset(closingButton.current, 'top')].filter((v) => v !== null)
      if (!tops.length || !bottoms.length) return
      overviewBand.top = Math.max(...tops)
      overviewBand.bottom = Math.min(...bottoms)
      overviewBand.version++
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const el of [introTitle.current, introButtons.current, closingTitle.current, closingButton.current]) if (el) observer.observe(el)
    window.addEventListener('resize', measure)
    document.fonts.ready.then(measure) // the script font changes the title's height
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  const toLetter = (behavior: ScrollBehavior) => letter.current?.scrollIntoView({ behavior })

  return (
    <>
      <div className="fixed inset-0" aria-hidden>
        <Canvas dpr={[1, 2]} camera={{ fov: 40, position: [0, 30, 20] }} gl={{ antialias: true }}>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>
      <Loader />

      {/* Clicks pass through to the map on the intro and closing screens (its pins are clickable); stop screens and the letter take them as usual. */}
      <main className="pointer-events-none relative z-10">
        <section className="pointer-events-none flex h-svh flex-col items-center bg-linear-to-b from-night/80 from-0% via-night/40 via-22% to-transparent to-45% px-6 pt-[8svh] text-center short:pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/90">Christmas {card.year}</p>
          <h1 className="mt-2 font-script text-[64px] leading-none drop-shadow-[0_2px_20px_rgba(0,0,0,0.7)] sm:text-[88px] lg:text-[104px] short:mt-0 short:text-[44px]">
            Merry Christmas
          </h1>
          <p ref={introTitle} className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-white/85 sm:text-base short:mt-1 short:text-xs">
            from {card.from}
          </p>
          <div ref={introButtons} className="pointer-events-auto mt-auto mb-[max(20px,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5 short:mb-3 short:flex-row">
            <button
              onClick={() => goTo(1)}
              className="bob flex flex-col items-center gap-1 rounded-full bg-[#081226]/60 px-4 py-2 text-sm text-white/90 backdrop-blur short:flex-row short:py-1"
            >
              {card.subtitle}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {/* Jumps straight to the letter rather than scrolling through every stop. */}
            <button
              onClick={() => toLetter('instant')}
              className="rounded px-2 py-1 text-[13px] text-white/85 underline decoration-white/50 underline-offset-4 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)] transition hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-gold"
            >
              or skip to our year in review
            </button>
          </div>
        </section>

        {stops.map((s, i) => (
          <section
            key={i}
            className="pointer-events-auto flex h-svh items-end px-4 pb-[max(20px,env(safe-area-inset-bottom))] md:items-center md:px-0 md:pb-0 md:pl-[6vw] short:items-center short:pb-0 short:pl-[max(16px,env(safe-area-inset-left))]"
          >
            <StopCard s={s} i={i} />
          </section>
        ))}

        <section className="pointer-events-none flex h-svh flex-col items-center bg-linear-to-b from-night/80 from-0% via-night/40 via-22% to-transparent to-45% px-6 pt-[8svh] text-center short:pt-3">
          <h2 className="font-script text-[60px] leading-none drop-shadow-[0_2px_20px_rgba(0,0,0,0.7)] sm:text-[84px] short:text-[44px]">Merry Christmas</h2>
          <p ref={closingTitle} className="mt-4 max-w-md text-base text-white/90 sm:text-lg short:mt-1 short:max-w-none short:text-sm">
            {card.closing}
          </p>
          <button
            ref={closingButton}
            onClick={() => letter.current?.scrollIntoView({ behavior: 'smooth' })}
            className="bob pointer-events-auto mt-auto mb-[max(24px,env(safe-area-inset-bottom))] flex flex-col items-center gap-1 rounded-full bg-[#081226]/60 px-4 py-2 text-sm text-white/90 backdrop-blur short:mb-3 short:flex-row short:py-1"
          >
            Read our year in review
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </section>

        {/* The year-in-review letter and the YouTube link; the map stays on its wide shot behind them. */}
        <section ref={letter} className="pointer-events-auto flex min-h-svh flex-col items-center px-4 pt-[10svh] text-center">
          <article className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0b1733]/85 p-6 text-left shadow-2xl backdrop-blur-md md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">{card.year} in review</p>
            <h2 className="mt-3 font-script text-4xl leading-tight md:text-5xl">{card.letter.greeting}</h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-white/85 md:text-base">
              {card.letter.paragraphs.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div>
            <p className="mt-6 font-script text-3xl text-gold md:text-4xl">{card.letter.signature}</p>
          </article>

          <a
            href={card.youtube.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex items-center gap-3 rounded-full border border-white/20 bg-[#0b1733]/85 py-2.5 pr-5 pl-3 text-left shadow-2xl backdrop-blur-md transition hover:border-white/40 hover:bg-[#13224a]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg width="36" height="26" viewBox="0 0 28 20" aria-hidden>
              <rect width="28" height="20" rx="5" fill="#ff0033" />
              <path d="M11 5.5v9l8-4.5z" fill="#fff" />
            </svg>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Watch our adventures on YouTube</span>
              <span className="block text-xs text-white/60">{card.youtube.name} · opens in a new tab</span>
            </span>
          </a>

          <div className="min-h-12 flex-1" />
          <button
            onClick={() => goTo(0)}
            className="rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur hover:bg-white/20"
          >
            Back to the start
          </button>
          {/* Required by the elevation data licences (see scripts/build-relief.mjs); NASA asks for the Blue Marble credit. */}
          <p className="mx-auto mt-4 mb-[max(16px,env(safe-area-inset-bottom))] max-w-2xl text-[10px] leading-snug text-white/40">
            Relief from Terrain Tiles on AWS Open Data. 3DEP, GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey;
            ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; Canada terrain data contains information licensed
            under the Open Government Licence – Canada; Mexico terrain data source: INEGI, Continental relief, 2016; ArcticDEM terrain
            data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681,
            1559691, and 1542736. Satellite imagery: Blue Marble Next Generation (December 2004), NASA Earth Observatory. Outlines from
            Natural Earth.
          </p>
        </section>
      </main>

      <nav className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2.5 md:flex short:gap-1" aria-label="Stops">
        {Array.from({ length: last + 1 }, (_, k) => (
          <button
            key={k}
            onClick={() => (k === last ? toLetter('smooth') : goTo(k))}
            aria-label={k === 0 ? 'Start' : k === last ? 'Year in review' : stops[k - 1].place}
            title={k === 0 ? 'Start' : k === last ? 'Year in review' : stops[k - 1].place}
            className={`h-2.5 w-2.5 rounded-full transition-all ${active === k ? 'scale-125 bg-gold' : 'bg-white/30 hover:bg-white/60'}`}
          />
        ))}
      </nav>
    </>
  )
}
