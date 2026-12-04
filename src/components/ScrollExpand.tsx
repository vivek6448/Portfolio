// Adapted from reactbits.dev (ScrollExpand-JS-CSS), trimmed to how this site
// uses it: page (window) scroll, no media, a title that fades out while the
// clipped frame expands to full-bleed, then the children fade in.
import { useEffect, useRef, type ReactNode } from 'react'

import './ScrollExpand.css'

const START_WIDTH = 42 // % of the stage
const START_HEIGHT = 58 // % of the stage
const START_RADIUS = 24 // px
const SCROLL_DISTANCE = 1.2 // viewport-heights of scroll to fully expand
const HOLD_DISTANCE = 0.35 // viewport-heights held fully expanded
const SMOOTHING = 0.1

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1)
  return t * t * (3 - 2 * t)
}

interface ScrollExpandProps {
  title?: string
  scrollHint?: string
  children?: ReactNode
}

const ScrollExpand = ({ title = '', scrollHint = '', children }: ScrollExpandProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const applyProgress = (p: number) => {
      const e = smoothstep(0, 1, p)

      if (frameRef.current) {
        const w = START_WIDTH + (100 - START_WIDTH) * e
        const h = START_HEIGHT + (100 - START_HEIGHT) * e
        const ix = Math.max(0, (100 - w) / 2)
        const iy = Math.max(0, (100 - h) / 2)
        const r = START_RADIUS * (1 - e)
        frameRef.current.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`
      }

      if (titleRef.current) {
        const out = smoothstep(0.4, 0.88, p)
        titleRef.current.style.opacity = `${1 - out}`
        titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`
      }

      if (hintRef.current) {
        const gone = smoothstep(0, 0.12, p)
        hintRef.current.style.opacity = `${1 - gone}`
        hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`
      }

      if (overlayRef.current) {
        const inn = smoothstep(0.68, 1, p)
        overlayRef.current.style.opacity = `${inn}`
        overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`
      }
    }

    let raf = 0
    let current = 0
    let target = 0
    let stageH = 0
    let running = false

    // Reads (innerHeight, clientWidth, track top) all happen before any style
    // writes, so this never forces a synchronous re-layout. Track top doesn't
    // depend on the track's own height, so reading it first is still correct.
    const measure = () => {
      const h = window.innerHeight
      if (h <= 0) return
      const width = stage.clientWidth
      const top = track.getBoundingClientRect().top
      stageH = h
      stage.style.height = `${stageH}px`
      track.style.height = `${stageH * (1 + SCROLL_DISTANCE + HOLD_DISTANCE)}px`
      stage.style.setProperty('--se-title-size', `${clamp((width || stageH) * 0.075, 20, 84)}px`)
      return top
    }

    const readProgress = () => clamp(-track.getBoundingClientRect().top / (stageH * SCROLL_DISTANCE), 0, 1)

    const tick = () => {
      const k = 1 - Math.exp(-1 / (60 * SMOOTHING))
      current += (target - current) * k
      if (Math.abs(target - current) < 0.0004) {
        current = target
        running = false
      }
      applyProgress(current)
      raf = running ? requestAnimationFrame(tick) : 0
    }

    const onScroll = () => {
      target = readProgress()
      if (reduceMotion) {
        current = target
        applyProgress(current)
        return
      }
      if (running) return
      running = true
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onResize = () => {
      const top = measure()
      target = top === undefined ? readProgress() : clamp(-top / (stageH * SCROLL_DISTANCE), 0, 1)
      current = target
      applyProgress(current)
    }

    onResize()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(stage)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [])

  return (
    <div className="scroll-expand">
      <div ref={trackRef} className="scroll-expand__track">
        <div ref={stageRef} className="scroll-expand__stage">
          <div ref={frameRef} className="scroll-expand__frame">
            {children ? (
              <div ref={overlayRef} className="scroll-expand__overlay">
                {children}
              </div>
            ) : null}
          </div>
          {title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default ScrollExpand
