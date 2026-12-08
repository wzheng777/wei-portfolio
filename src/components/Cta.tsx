import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { profile } from '../data/resume'
import { FileIcon, GitHubIcon, LinkedInIcon, MailIcon } from './icons'

const btn =
  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3.5 py-2.5 sm:px-4 text-[0.95rem] font-semibold transition-colors duration-200 will-change-transform'
export const primaryBtn = `${btn} bg-accent text-on-accent hover:bg-[#FF8240] active:bg-[#E05A10]`
export const ghostBtn = `${btn} border border-ink/25 bg-paper/80 text-ink hover:border-accent hover:text-accent-ink active:bg-paper-2`

/** Magnetic hover (design-system motion preset). Neutral under reduced motion or coarse pointers. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'elastic.out(1,0.4)' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'elastic.out(1,0.4)' })
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - r.left - r.width / 2) * 0.25)
        yTo((e.clientY - r.top - r.height / 2) * 0.25)
      }
      const onLeave = () => { xTo(0); yTo(0) }
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      return () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
        gsap.set(el, { x: 0, y: 0 })
      }
    })
    return () => mm.revert()
  }, [])
  return ref
}

function Magnet({ href, className, children, external }: { href: string; className: string; children: React.ReactNode; external?: boolean }) {
  const ref = useMagnet<HTMLAnchorElement>()
  return (
    <a ref={ref} href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  )
}

export function CtaRow({ className = '' }: { className?: string }) {
  const { linkedin, github, email, resumePdf } = profile.links
  const resumeHref = resumePdf ?? `mailto:${email}?subject=${encodeURIComponent('Résumé request')}`
  return (
    <div className={`grid grid-cols-2 gap-2 min-[420px]:flex min-[420px]:flex-wrap sm:gap-3 ${className}`}>
      <Magnet href={linkedin} className={primaryBtn} external>
        <LinkedInIcon /> <span className="min-[420px]:hidden">LinkedIn</span><span className="hidden min-[420px]:inline">Message me on LinkedIn</span><span className="sr-only"> (opens in a new tab)</span>
      </Magnet>
      <Magnet href={github} className={ghostBtn} external>
        <GitHubIcon /> GitHub<span className="sr-only"> (opens in a new tab)</span>
      </Magnet>
      <Magnet href={`mailto:${email}`} className={ghostBtn}>
        <MailIcon /> Email
      </Magnet>
      <Magnet href={resumeHref} className={ghostBtn} external={!!resumePdf}>
        <FileIcon /> Résumé<span className="sr-only">{resumePdf ? ' (PDF)' : ', request by email'}</span>
      </Magnet>
    </div>
  )
}
