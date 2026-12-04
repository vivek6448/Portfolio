import type { ReactNode } from 'react'

// Scroll-scrubbed blur-in entrance, done with a CSS scroll-driven animation
// (`.cinematic-reveal` in index.css) instead of gsap + ScrollTrigger:
// no JS on the main thread while scrolling, and gsap stays out of the entry
// bundle. Browsers without `animation-timeline` support simply show the
// section without the effect.
export default function CinematicSection({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`cinematic-reveal ${className}`.trim()}>{children}</div>
}
