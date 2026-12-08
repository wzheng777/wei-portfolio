import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/resume'
import { CloseIcon, MenuIcon } from './icons'

const links = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#work', label: 'Work' },
  { href: '#contact', label: 'Contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const linkCls = 'rounded px-2 py-2 text-[0.95rem] text-muted transition-colors duration-200 hover:text-ink'
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-sky/85 backdrop-blur-sm">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent">
        Skip to content
      </a>
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="font-display text-lg font-semibold tracking-tight text-ink">
          {profile.name}
          <span className="ml-2 text-sm font-medium text-muted">{profile.credential}</span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}><a className={linkCls} href={l.href}>{l.label}</a></li>
          ))}
        </ul>
        <button
          ref={btnRef}
          type="button"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-ink/30 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </nav>
      <div id="mobile-menu" hidden={!open} className="border-t border-ink/10 bg-sky md:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col px-5 py-2">
          {links.map((l) => (
            <li key={l.href}>
              <a className="block min-h-11 py-3 text-ink" href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
