import { lazy, Suspense, useCallback, useState } from 'react'
import Hero from './components/Hero'
import Footer from './components/Footer'
import Preloader from './components/Preloader'
import CinematicSection from './components/CinematicSection'
import StaticBackdrop from './components/StaticBackdrop'
// Philosophy sits directly under the hero (above the fold on phones), so it's
// imported eagerly: a lazy chunk would paint a placeholder first and then shift
// everything below it when the much taller real section swaps in (CLS).
import Philosophy from './components/Philosophy'

// Navbar pulls in gsap (via StaggeredMenu) — lazy-load it like the below-fold
// sections so gsap doesn't land in the main bundle. No fallback needed since
// it's a fixed-position overlay with no layout space to reserve.
const Navbar = lazy(() => import('./components/Navbar'))
const About = lazy(() => import('./components/About'))
const Skills = lazy(() => import('./components/Skills'))
const Experience = lazy(() => import('./components/Experience'))
const Projects = lazy(() => import('./components/Projects'))
const Contact = lazy(() => import('./components/Contact'))

// Loading fallback
const SectionSkeleton = () => (
  <div className="h-96 bg-bg animate-pulse" />
)

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [bgReady, setBgReady] = useState(false)
  const handleBgReady = useCallback(() => setBgReady(true), [])

  return (
    <div className="bg-bg text-white font-sans">
      {/* Fixed full-page background photo. Mounted under the preloader so it
          loads (and decodes) while the counter runs — see Preloader's `ready`. */}
      <StaticBackdrop onReady={handleBgReady} />
      {/* The page renders immediately *underneath* the preloader (z-100) rather
          than mounting after it: the browser paints real content right away
          (good FCP/LCP) and sections are ready the moment the curtain lifts.
          Only the hero's intro animation waits for the preloader to finish. */}
      <Preloader onDone={() => setIsLoading(false)} ready={bgReady} />
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>
      <main className="relative z-10">
        <section id="hero"><Hero introReady={!isLoading} /></section>
        <section id="philosophy"><CinematicSection><Philosophy /></CinematicSection></section>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="about"><CinematicSection><About /></CinematicSection></section>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="skills"><CinematicSection><Skills /></CinematicSection></section>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="experience"><CinematicSection><Experience /></CinematicSection></section>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="projects"><CinematicSection><Projects /></CinematicSection></section>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="contact"><CinematicSection><Contact /></CinematicSection></section>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default App
