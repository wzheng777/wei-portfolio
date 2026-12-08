import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { about, experience, profile, projects, skills, type Role } from '../data/resume'
import { CtaRow } from './Cta'
import { ChevronIcon, GitHubIcon, LinkedInIcon, MailIcon } from './icons'

gsap.registerPlugin(ScrollTrigger)

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative px-5 py-14 sm:px-8 sm:py-20">
      <div className="panel mx-auto max-w-6xl rounded-[28px] px-5 py-10 sm:px-10 sm:py-14">
        <h2 id={`${id}-title`} className="font-display text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
          {title}
        </h2>
        {intro && <p className="mt-3 max-w-[60ch] text-muted">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

export function About() {
  return (
    <Section id="about" title="Software for every layer of a connected device">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="max-w-[64ch] space-y-5 text-[1.0625rem] leading-[1.7] text-ink/90">
          {about.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        </div>
        <dl className="space-y-5 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {about.details.map((d) => (
            <div key={d.label}>
              <dt className="font-display text-sm font-semibold text-accent-ink">{d.label}</dt>
              <dd className="mt-1 text-[0.98rem] text-ink/90">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}

function RoleItem({ role }: { role: Role }) {
  const [open, setOpen] = useState(false)
  const moreId = `more-${role.company}-${role.start}`.replace(/[^a-z0-9-]/gi, '')
  return (
    <li className="relative grid gap-2 pb-12 pl-8 last:pb-0 md:grid-cols-[10rem_1fr] md:gap-8 md:pl-0">
      <p className="text-[0.95rem] tabular-nums text-muted md:pt-1 md:text-right">
        <span className="sr-only">Dates: </span>{role.start} – {role.end}
      </p>
      {/* via on the trace */}
      <span aria-hidden="true" data-via className="absolute left-0 top-1.5 size-3.5 rounded-full border-2 border-line bg-paper transition-colors duration-300 md:left-[calc(10rem+0.75rem)]" />
      <div className="md:pl-10">
        <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">{role.title}</h3>
        <p className="mt-1 text-accent-ink">{role.company}<span className="text-muted">, {role.location}</span></p>
        <ul className="mt-4 max-w-[68ch] list-disc space-y-2 pl-5 text-ink/90 marker:text-accent">
          {role.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        {role.more && (
          <>
            <ul id={moreId} hidden={!open} className="mt-2 max-w-[68ch] list-disc space-y-2 pl-5 text-ink/90 marker:text-accent">
              {role.more.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={moreId}
              onClick={() => setOpen((o) => !o)}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded text-[0.95rem] font-semibold text-accent-ink hover:text-ink"
            >
              {open ? 'Show less' : `Show ${role.more.length} more`}
              <ChevronIcon className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>
          </>
        )}
      </div>
    </li>
  )
}

export function Experience() {
  const root = useRef<HTMLOListElement>(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // The trace "draws" as you read down the timeline; vias light up as they are reached.
      gsap.fromTo('[data-trace-fill]', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
      })
      gsap.utils.toArray<HTMLElement>('[data-via]').forEach((via) => {
        ScrollTrigger.create({ trigger: via, start: 'top 70%', toggleClass: { targets: via, className: 'via-on' } })
      })
    }, root)
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('[data-via]', { className: '+=via-on' })
    }, root)
    return () => mm.revert()
  }, [])
  return (
    <Section id="experience" title="Experience" intro="From power supply prototypes to fleet Android devices, GNSS correction services and BLE field equipment.">
      <ol ref={root} className="relative">
        <span aria-hidden="true" className="absolute bottom-0 left-[6px] top-2 w-0.5 bg-line md:left-[calc(10rem+0.75rem+6px)]">
          <span data-trace-fill className="block h-full w-full origin-top bg-accent" />
        </span>
        {experience.map((r) => <RoleItem key={r.company + r.start} role={r} />)}
      </ol>
    </Section>
  )
}

export function Skills() {
  return (
    <Section id="skills" title="Skills across the software stack">
      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((g) => (
          <div key={g.name} className="border-t-2 border-accent pt-4">
            <h3 className="font-display text-xl font-semibold text-ink">{g.name}</h3>
            <p className="mt-1 text-[0.95rem] text-muted">{g.blurb}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="rounded border border-line bg-paper-2 px-2.5 py-1 text-[0.9rem] text-ink">{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Work() {
  return (
    <Section id="work" title="Selected work" intro="Most of my work ships inside employers' products, so these are described rather than linked.">
      <ul className="divide-y divide-line border-y border-line">
        {projects.map((p) => (
          <li key={p.name} className={`grid gap-3 py-7 md:grid-cols-[1fr_1.6fr] md:gap-10`}>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                {p.href ? <a className="underline decoration-accent underline-offset-4 hover:text-accent-ink" href={p.href}>{p.name}</a> : p.name}
              </h3>
              <p className="mt-1 text-[0.95rem] text-muted">{p.context}</p>
            </div>
            <div>
              <p className="max-w-[60ch] text-ink/90">{p.summary}</p>
              <p className="mt-3 text-[0.9rem] text-accent-ink">
                <span className="sr-only">Built with: </span>{p.stack.join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Contact() {
  const { linkedin, github, email } = profile.links
  const row = 'flex min-h-11 items-center gap-3 rounded py-2 text-ink underline-offset-4 hover:text-accent-ink hover:underline'
  return (
    <Section id="contact" title="Let's build your next app or platform" intro="Open to full-time roles in mobile (Android and React Native), Android platform and backend / full-stack development. Remote or hybrid.">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
        <CtaRow />
        <ul className="space-y-1">
          <li><a className={row} href={linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon /> linkedin.com/in/xing-wei-wei-zheng<span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a className={row} href={github} target="_blank" rel="noopener noreferrer"><GitHubIcon /> github.com/wzheng777<span className="sr-only"> (opens in a new tab)</span></a></li>
          <li><a className={row} href={`mailto:${email}`}><MailIcon /> {email}</a></li>
        </ul>
      </div>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="px-5 pb-10 pt-4 text-center text-sm text-muted sm:px-8">
      <p>© {new Date().getFullYear()} {profile.name}. 3D scene is procedural, built with three.js and React Three Fiber.</p>
    </footer>
  )
}
