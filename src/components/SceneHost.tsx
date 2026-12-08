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

/** Static drawing of the DGNSS signal path (satellite, ground station, backend server, phone on the Android stack, browser), used when there is no WebGL. */
export function StaticScene() {
  return (
    <svg viewBox="150 0 680 560" preserveAspectRatio="xMaxYMid meet" className="h-full w-full overflow-visible" aria-hidden="true" focusable="false">
      {/* orbit + satellite on the back-left, orange downlink arcing over the phone to the ground reference station */}
      <ellipse cx="420" cy="62" rx="250" ry="36" fill="none" stroke="#7F8DD0" strokeWidth="2" />
      <g transform="translate(236 56)">
        <rect x="-18" y="-14" width="36" height="28" rx="7" fill="#FBF6EC" />
        <rect x="-70" y="-9" width="46" height="18" rx="4" fill="#1E2747" />
        <rect x="24" y="-9" width="46" height="18" rx="4" fill="#1E2747" />
        <path d="M-7 12 L0 22 L7 12 Z" fill="#F26B1D" />
      </g>
      <path d="M238 74 C 330 -10 560 -6 612 214" stroke="#F26B1D" strokeWidth="3" strokeDasharray="8 8" fill="none" />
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
      {/* GNSS ground reference station: antenna dome on a mast, tripod */}
      <g transform="translate(612 372)">
        <path d="M0 -70 L-30 0 M0 -70 L30 0 M0 -70 L8 0" stroke="#1E2747" strokeWidth="6" strokeLinecap="round" />
        <rect x="-4" y="-128" width="8" height="60" rx="4" fill="#C9CEDB" />
        <ellipse cx="0" cy="-132" rx="30" ry="9" fill="#FBF6EC" stroke="#F26B1D" strokeWidth="3" />
        <path d="M-22 -134 A 22 16 0 0 1 22 -134 Z" fill="#FFFFFF" />
      </g>
      {/* backend server node with status LEDs */}
      <g transform="translate(706 372)">
        <rect x="-34" y="-96" width="68" height="96" rx="12" fill="#FBF6EC" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="-26" y={-86 + i * 30} width="52" height="22" rx="6" fill={i === 1 ? '#2B3561' : '#1E2747'} />
            <circle cx="-16" cy={-75 + i * 30} r="3.5" fill="#1FAE55" />
            <circle cx="-6" cy={-75 + i * 30} r="3.5" fill="#F26B1D" />
          </g>
        ))}
      </g>
      {/* floating browser window with a simple web UI */}
      <g transform="translate(690 128)">
        <rect x="-72" y="-50" width="144" height="100" rx="14" fill="#FBF6EC" stroke="#E2D6BF" strokeWidth="2" />
        <path d="M-72 -36 L-72 -36 A14 14 0 0 1 -58 -50 L58 -50 A14 14 0 0 1 72 -36 L72 -30 L-72 -30 Z" fill="#E9E1D1" />
        {['#F26B1D', '#E2B23C', '#1FAE55'].map((c, i) => <circle key={c} cx={-58 + i * 12} cy="-40" r="4" fill={c} />)}
        <rect x="-30" y="-46" width="80" height="11" rx="5.5" fill="#FBF6EC" />
        <rect x="-58" y="-18" width="70" height="9" rx="4.5" fill="#1E2747" />
        <rect x="-58" y="-3" width="52" height="6" rx="3" fill="#9AA8E0" />
        <rect x="-58" y="9" width="30" height="12" rx="6" fill="#F26B1D" />
        {['#B3BFE9', '#F1EADC', '#1FAE55'].map((c, i) => <rect key={c} x={-58 + i * 40} y="27" width="34" height="16" rx="5" fill={c} />)}
      </g>
      {/* correction streams: station -> server, server -> phone, server -> browser */}
      <path d="M624 330 Q 660 318 676 330" stroke="#F26B1D" strokeWidth="3" strokeDasharray="7 7" fill="none" />
      <path d="M676 344 Q 560 372 372 330" stroke="#F26B1D" strokeWidth="3" strokeDasharray="7 7" fill="none" />
      <path d="M712 276 Q 748 236 724 180" stroke="#F26B1D" strokeWidth="3" strokeDasharray="7 7" fill="none" />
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
