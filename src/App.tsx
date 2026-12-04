import { lazy, Suspense } from 'react'
import Hero from './components/Hero'
import Footer from './components/Footer'
import CinematicSection from './components/CinematicSection'
import StaticBackdrop from './components/StaticBackdrop'

// Navbar pulls in gsap (via StaggeredMenu) — lazy-load it like the below-fold
// sections so gsap doesn't land in the main bundle. No fallback needed since
// it's a fixed-position overlay with no layout space to reserve.
const Navbar = lazy(() => import('./components/Navbar'))
const Philosophy = lazy(() => import('./components/Philosophy'))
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
  return (
    <div className="bg-bg text-white font-sans">
      {/* Fixed full-page background photo. */}
      <StaticBackdrop />
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>
      <main className="relative z-10">
        <section id="hero"><Hero /></section>
        <Suspense fallback={<SectionSkeleton />}>
          <section id="philosophy"><CinematicSection><Philosophy /></CinematicSection></section>
        </Suspense>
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
