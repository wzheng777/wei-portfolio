import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useReducedMotion } from '../lib/motion'

const Scene = lazy(() => import('../three/Scene'))

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function Loader() {
  return (
    <div className="absolute bottom-6 right-5 flex items-center gap-3 rounded-full border border-line bg-paper/95 px-4 py-3 shadow-sm sm:bottom-8 sm:right-8">
      <span className="loader-trace block h-1 w-16 rounded bg-line" />
      <span className="text-sm text-muted">Loading the 3D scene…</span>
    </div>
  )
}

const STACK = ['Apps', 'Framework', 'System services / HAL', 'Linux kernel', 'Bootloader']

/** Static drawing of the phone on the Android platform stack, used when there is no WebGL. */
export function StaticScene() {
  return (
    <svg viewBox="150 0 610 560" preserveAspectRatio="xMaxYMid meet" className="h-full w-full overflow-visible" aria-hidden="true" focusable="false">
      {/* orbit + satellite + orange downlink */}
      <ellipse cx="290" cy="70" rx="200" ry="34" fill="none" stroke="#7F8DD0" strokeWidth="2" />
      <g transform="translate(420 48)">
        <rect x="-18" y="-14" width="36" height="28" rx="7" fill="#FBF6EC" />
        <rect x="-70" y="-9" width="46" height="18" rx="4" fill="#1E2747" />
        <rect x="24" y="-9" width="46" height="18" rx="4" fill="#1E2747" />
      </g>
      <path d="M416 64 L300 150" stroke="#F26B1D" strokeWidth="3" strokeDasharray="8 8" />
      {/* phone */}
      <g transform="translate(300 250) rotate(-6)">
        <rect x="-62" y="-124" width="124" height="248" rx="24" fill="#1E2747" />
        <rect x="-54" y="-116" width="108" height="232" rx="18" fill="#FBF6EC" />
        <rect x="-18" y="-108" width="36" height="9" rx="4.5" fill="#1E2747" />
        <rect x="-44" y="-88" width="88" height="58" rx="12" fill="#1E2747" />
        <rect x="-36" y="-76" width="44" height="8" rx="4" fill="#FBF6EC" />
        <rect x="-36" y="-58" width="30" height="14" rx="7" fill="#F26B1D" />
        {['#F26B1D', '#B3BFE9', '#1FAE55'].map((c, i) => <rect key={c} x={-44 + i * 30} y="-20" width="26" height="26" rx="8" fill={c} />)}
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x="-44" y={16 + i * 34} width="88" height="28" rx="9" fill="#F1EADC" />
            <circle cx="-30" cy={30 + i * 34} r="8" fill={i ? '#1FAE55' : '#B3BFE9'} />
            <rect x="-16" y={26 + i * 34} width="46" height="7" rx="3.5" fill="#1E2747" />
          </g>
        ))}
      </g>
      {/* floating app cards */}
      <g transform="translate(150 150) rotate(-10)"><rect x="-26" y="-26" width="52" height="52" rx="14" fill="#FBF6EC" /><rect x="-16" y="-16" width="32" height="20" rx="6" fill="#F26B1D" /><rect x="-16" y="8" width="22" height="5" rx="2.5" fill="#1E2747" /></g>
      <g transform="translate(455 210) rotate(8)"><rect x="-26" y="-26" width="52" height="52" rx="14" fill="#1E2747" /><circle cx="0" cy="6" r="5" fill="#1FAE55" /><path d="M-12 0a14 14 0 0 1 24 0M-19 -7a23 23 0 0 1 38 0" stroke="#1FAE55" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
      {/* stack */}
      {STACK.map((name, i) => {
        const y = 372 + i * 36
        const shade = ['#FBF6EC', '#F5EDE0', '#EFE6D6', '#E9DECB', '#E4D8C2'][i]
        return (
          <g key={name}>
            <rect x="120" y={y} width="360" height="30" rx="10" fill={shade} />
            <rect x="296" y={y + 9} width="3" height="12" fill="#F26B1D" />
            <text x="308" y={y + 20} fontFamily="'Space Grotesk Variable', sans-serif" fontSize="15" fontWeight="600" fill="#1E2747">{name}</text>
          </g>
        )
      })}
      {/* green pulses rising through the stack */}
      {[150, 170, 190].map((x, i) => <circle key={x} cx={x} cy={520 - i * 60} r="5" fill="#1FAE55" opacity={0.85} />)}
      {/* green signal from Wei's laptop toward the phone */}
      <path d="M96 318 Q 170 300 240 262" stroke="#1FAE55" strokeWidth="3" strokeDasharray="7 7" fill="none" />
    </svg>
  )
}

export function SceneHost({ webgl }: { webgl: boolean }) {
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Let the DOM hero paint first; then fetch the 3D chunk.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 1200 })
      return () => window.cancelIdleCallback?.(id)
    }
    const t = window.setTimeout(() => setReady(true), 200)
    return () => window.clearTimeout(t)
  }, [])

  if (!webgl) return null // the hero renders the static scene + avatar itself

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      {!ready ? (
        <Loader />
      ) : (
        <Boundary fallback={<div className="absolute right-0 top-16 hidden h-[70svh] sm:block"><StaticScene /></div>}>
          <Suspense fallback={<Loader />}>
            <Scene reduced={reduced} />
          </Suspense>
        </Boundary>
      )}
    </div>
  )
}
