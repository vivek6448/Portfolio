import { useEffect, useRef, useState } from 'react'

type Easing = (t: number) => number
const easeOut: Easing = t => 1 - (1 - t) * (1 - t)
// Approximates cubic-bezier(0.16, 1, 0.3, 1) — fast start, long gentle tail.
const easeOutExpo: Easing = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

// Minimal rAF tween: drives `get`/`set` from the current value to `to`.
function tween(
  get: () => number,
  set: (v: number) => void,
  to: number,
  { duration, ease, onComplete }: { duration: number; ease: Easing; onComplete?: () => void }
) {
  const from = get()
  const start = performance.now()
  let raf = requestAnimationFrame(function step(now) {
    const t = Math.min(1, (now - start) / (duration * 1000))
    set(from + (to - from) * ease(t))
    if (t < 1) raf = requestAnimationFrame(step)
    else onComplete?.()
  })
  return { stop: () => cancelAnimationFrame(raf) }
}

// #6b7280 → #e2452b as the count goes 0 → 100
function dividerColor(v: number) {
  const p = Math.max(0, Math.min(1, v / 100))
  const mix = (a: number, b: number) => Math.round(a + (b - a) * p)
  return `rgb(${mix(0x6b, 0xe2)}, ${mix(0x72, 0x45)}, ${mix(0x80, 0x2b)})`
}

export default function Preloader({ onDone, ready }: { onDone: () => void; ready: boolean }) {
  // Read synchronously on first render so reduced-motion users never see a
  // single frame of the preloader before it's skipped.
  const [skip] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [visible, setVisible] = useState(!skip)
  const [fading, setFading] = useState(false)
  const [count, setCount] = useState(0)
  const countRef = useRef(0)

  // `ready` (the background photo has loaded) can flip true well after — or
  // well before — the page's own load event. Both need to be true before the
  // preloader is allowed to finish, or the backdrop pops in a beat after the
  // page is already visible. Refs (not the `ready` prop directly) so the mount
  // effect below, which only runs once, always reads the current value.
  const readyRef = useRef(ready)
  useEffect(() => {
    readyRef.current = ready
  }, [ready])
  const pageLoadedRef = useRef(false)
  const forceRef = useRef(false)
  const finishedRef = useRef(false)
  const tryFinishRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (skip) {
      onDone()
      return
    }

    let cancelled = false
    const getCount = () => countRef.current
    const setCountValue = (v: number) => {
      countRef.current = v
      setCount(v)
    }
    let ramp: { stop: () => void } | null = null
    let finish: { stop: () => void } | null = null
    let fadeTimer = 0

    function tryFinish() {
      if (finishedRef.current || cancelled) return
      if (!pageLoadedRef.current || !(readyRef.current || forceRef.current)) return
      finishedRef.current = true
      // Stop the slow ramp first — otherwise it keeps writing its own (lower)
      // value every frame and the counter jumps back down after hitting 100.
      ramp?.stop()
      finish = tween(getCount, setCountValue, 100, {
        duration: 1,
        ease: easeOut,
        onComplete: () => {
          if (cancelled) return
          fadeTimer = window.setTimeout(() => {
            if (cancelled) return
            setFading(true)
          }, 900)
        },
      })
    }
    tryFinishRef.current = tryFinish

    // Ties the visual count to real page-load state: ramp toward (but not to)
    // 100 while waiting on `load`, then snap the rest of the way once the
    // page is actually ready — never a fixed timer disconnected from reality.
    const alreadyReady = document.readyState === 'complete'
    if (alreadyReady) pageLoadedRef.current = true

    ramp = tween(getCount, setCountValue, alreadyReady ? 96 : 90, {
      duration: alreadyReady ? 1.2 : 4.2,
      ease: easeOutExpo,
      onComplete: () => tryFinish(),
    })

    function onWindowLoad() {
      pageLoadedRef.current = true
      tryFinish()
    }
    if (!alreadyReady) {
      window.addEventListener('load', onWindowLoad, { once: true })
    }

    // Never let a slow/failed asset fetch hang the preloader forever.
    const forceTimer = window.setTimeout(() => {
      forceRef.current = true
      tryFinish()
    }, 4500)

    return () => {
      cancelled = true
      ramp?.stop()
      finish?.stop()
      window.removeEventListener('load', onWindowLoad)
      window.clearTimeout(forceTimer)
      window.clearTimeout(fadeTimer)
    }
    // Runs once by design: `onDone` is read via closure at mount, not tracked
    // as a dep — adding it would re-run this whole init sequence (and restart
    // the ramp) on every re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip])

  // `ready` can flip true after the page-load condition already fired —
  // the mount effect above has no reason to re-run on its own, so re-check here.
  useEffect(() => {
    if (ready) tryFinishRef.current()
  }, [ready])

  useEffect(() => {
    if (skip) return
    document.body.style.overflow = visible ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [visible, skip])

  if (skip || !visible) return null

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg transition-opacity duration-500 ease-in-out ${fading ? 'opacity-0' : 'opacity-100'}`}
      onTransitionEnd={e => {
        if (!fading || e.target !== e.currentTarget) return
        setVisible(false)
        onDone()
      }}
    >
      <span className="font-display font-bold text-6xl sm:text-7xl md:text-8xl tabular-nums text-white">
        {Math.round(count)}
      </span>
      <span className="mt-6 h-px w-40 sm:w-56" style={{ backgroundColor: dividerColor(count) }} />
    </div>
  )
}
