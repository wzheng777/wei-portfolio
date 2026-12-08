import { useEffect, useState } from 'react'

/** Shared, mutable scroll state read inside the render loop (no React re-renders). */
export const scrollState = { progress: 0 }

const QUERY = '(prefers-reduced-motion: reduce)'

/** Live prefers-reduced-motion value; updates if the OS setting changes mid-session. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
