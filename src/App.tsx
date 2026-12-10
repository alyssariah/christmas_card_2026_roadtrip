import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import Scene from './Scene'
import { stops, card, type Stop } from './stops'
import { scroll } from './scroll'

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

function StopCard({ s, i }: { s: Stop; i: number }) {
  return (
    <article className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b1733]/80 p-4 shadow-2xl backdrop-blur-md md:p-6">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
        <span>
          {s.place}, {s.region}
          {s.date && <span className="text-white/50"> · {monthYear(s.date)}</span>}
        </span>
        <span className="text-white/50">
          Stop {i + 1} / {stops.length}
        </span>
      </div>
      <div className="flex gap-4 md:block">
        <img
          src={base + s.photo}
          alt={s.caption ?? s.title}
          loading="lazy"
          className="h-20 w-20 shrink-0 rounded-lg object-cover md:mb-4 md:aspect-[4/3] md:h-auto md:w-full"
        />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-snug md:text-2xl">
            {s.title}
            {s.placeholder && (
              <span className="ml-2 inline-block rounded-full bg-amber-300/20 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-amber-200">
                placeholder
              </span>
            )}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-white/85 md:text-base">{s.story}</p>
          {s.caption && <p className="mt-2 hidden text-sm italic text-white/60 md:block">{s.caption}</p>}
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      scroll.t = window.scrollY / window.innerHeight
      setActive(Math.round(scroll.t))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const goTo = (k: number) => window.scrollTo({ top: k * window.innerHeight, behavior: 'smooth' })
  const last = stops.length + 1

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

      <main className="relative z-10">
        <section className="flex h-svh flex-col items-center px-6 pt-[8svh] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/90">Christmas {card.year}</p>
          <h1 className="mt-2 font-script text-[64px] leading-none drop-shadow-[0_2px_20px_rgba(0,0,0,0.7)] sm:text-[88px] lg:text-[104px]">
            Merry Christmas
          </h1>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-white/85 sm:text-base">from {card.from}</p>
          <button
            onClick={() => goTo(1)}
            className="bob mt-auto mb-[max(24px,env(safe-area-inset-bottom))] flex flex-col items-center gap-1 rounded-full bg-[#081226]/60 px-4 py-2 text-sm text-white/90 backdrop-blur"
          >
            {card.subtitle}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </section>

        {stops.map((s, i) => (
          <section
            key={i}
            className="flex h-svh items-end px-4 pb-[max(20px,env(safe-area-inset-bottom))] md:items-center md:px-0 md:pb-0 md:pl-[6vw]"
          >
            <StopCard s={s} i={i} />
          </section>
        ))}

        <section className="flex h-svh flex-col items-center px-6 pt-[8svh] text-center">
          <h2 className="font-script text-[60px] leading-none drop-shadow-[0_2px_20px_rgba(0,0,0,0.7)] sm:text-[84px]">Merry Christmas</h2>
          <p className="mt-4 max-w-md text-base text-white/90 sm:text-lg">{card.closing}</p>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold">Love, {card.from}</p>
          <button
            onClick={() => goTo(0)}
            className="mt-auto mb-[max(24px,env(safe-area-inset-bottom))] rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur hover:bg-white/20"
          >
            Back to the start
          </button>
        </section>
      </main>

      <nav className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2.5 md:flex" aria-label="Stops">
        {Array.from({ length: last + 1 }, (_, k) => (
          <button
            key={k}
            onClick={() => goTo(k)}
            aria-label={k === 0 ? 'Start' : k === last ? 'Closing' : stops[k - 1].place}
            title={k === 0 ? 'Start' : k === last ? 'Closing' : stops[k - 1].place}
            className={`h-2.5 w-2.5 rounded-full transition-all ${active === k ? 'scale-125 bg-gold' : 'bg-white/30 hover:bg-white/60'}`}
          />
        ))}
      </nav>
    </>
  )
}
