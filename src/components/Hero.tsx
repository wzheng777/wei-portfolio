import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { profile } from '../data/resume'
import { CtaRow } from './Cta'
import avatarUrl from '../assets/wei-avatar.webp'
import { StaticScene } from './SceneHost'

export function Hero({ webgl }: { webgl: boolean }) {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // The one orchestrated moment: the name rises out of its slot, then the rest settles in.
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('[data-rise]', { yPercent: 110, duration: 1.1, stagger: 0.08 })
        .from('[data-settle]', { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.07 }, '-=0.6')
    }, root)
    return () => mm.revert()
  }, [])

  const [first, last] = profile.name.split(' ')
  return (
    <section id="top" ref={root} aria-labelledby="hero-title" className="relative flex min-h-[max(100svh,46rem)] items-end pb-6 sm:min-h-[100svh] pt-28 sm:items-center sm:pb-20">
      {/* Scrim keeps text at 4.5:1+ over the 3D scene */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_38%,rgba(179,191,233,.92)_62%)] sm:bg-[linear-gradient(90deg,rgba(179,191,233,.95)_0%,rgba(179,191,233,.85)_30%,transparent_46%)]" />
      {/* The 3D scene shows Wei's character on WebGL; this image carries the alt text, and is the visible fallback without WebGL. */}
      {webgl ? (
        <img src={avatarUrl} alt={profile.avatarAlt} className="sr-only" />
      ) : (
        <>
          {/* No-WebGL hero: one static group, Wei (laptop) on the left, phone on the Android platform stack on the right. */}
          <div className="pointer-events-none absolute left-1/2 top-[4.6rem] aspect-[760/560] h-[34svh] -translate-x-1/2 sm:left-auto sm:right-[-2%] sm:top-auto sm:bottom-[3svh] sm:h-[52svh] sm:translate-x-0 sm:bottom-[14svh]">
            <div aria-hidden="true" className="absolute inset-0"><StaticScene /></div>
            <img src={avatarUrl} alt={profile.avatarAlt} width={496} height={1092} className="absolute bottom-[3%] left-[1%] h-[64%] w-auto" />
          </div>
        </>
      )}
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div id="hero-copy" className="max-w-2xl">
          <p data-settle className="mb-2 flex items-center gap-3 font-display text-base font-medium text-ink min-[400px]:text-lg sm:mb-4">
            <span aria-hidden="true" className="h-1 w-8 rounded-full bg-accent" />
            {profile.title}, {profile.credential}
          </p>
          <h1 id="hero-title" className="font-display text-[clamp(2.5rem,12.5vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.04em] text-ink">
            <span className="block overflow-hidden pb-[0.06em]"><span data-rise className="block">{first}</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span data-rise className="block">{last}</span></span>
          </h1>
          <p data-settle className="mt-3 max-w-[34rem] text-base leading-snug text-ink/90 min-[400px]:text-lg min-[400px]:leading-relaxed sm:mt-6 sm:text-xl">{profile.lead}</p>
          <ul data-settle className="mt-3 flex min-[400px]:mt-5 flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-muted">
            {profile.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {f}
              </li>
            ))}
          </ul>
          <div data-settle><CtaRow className="mt-4 min-[400px]:mt-6 sm:mt-8" /></div>
        </div>
      </div>
    </section>
  )
}
