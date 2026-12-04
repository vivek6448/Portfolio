import bg960 from '../assets/bg-dev-960.webp'
import bg1280 from '../assets/bg-dev-1280.webp'
import bg1920 from '../assets/bg-dev-1920.webp'
import bg2560 from '../assets/bg-dev-2560.webp'
import bgTablet1024 from '../assets/bg-dev-tablet-1024.webp'
import bgTablet1668 from '../assets/bg-dev-tablet-1668.webp'
import bgMobile480 from '../assets/bg-dev-mobile-480.webp'
import bgMobile780 from '../assets/bg-dev-mobile-780.webp'

// Site-wide fixed background (dark developer-themed graphic), art-directed:
// - portrait, < 768px wide  → tall phone layout
// - portrait, ≥ 768px wide  → iPad portrait layout
// - landscape (desktop, iPad landscape, phone landscape) → wide layout
// Each is WebP at a few widths; the browser picks the smallest that covers
// viewport × DPR. Originals are kept in assets-src/background/.
// It's usually the LCP element, so it's also preloaded from index.html by the
// `preload-critical-assets` plugin in vite.config.ts — keep the media queries
// there in sync with these.
const MEDIA_TABLET = '(orientation: portrait) and (min-width: 768px)'
const MEDIA_MOBILE = '(orientation: portrait)'

const SRCSET_DESKTOP = `${bg960} 960w, ${bg1280} 1280w, ${bg1920} 1920w, ${bg2560} 2560w`
const SRCSET_TABLET = `${bgTablet1024} 1024w, ${bgTablet1668} 1668w`
const SRCSET_MOBILE = `${bgMobile480} 480w, ${bgMobile780} 780w`

// `onReady` fires once the chosen image has loaded (or failed — the preloader
// shouldn't wait on a broken image). The ref check covers an image that was
// already complete from cache before React attached onLoad.
export default function StaticBackdrop({ onReady }: { onReady?: () => void }) {
  return (
    <picture>
      {/* Order matters: the first matching <source> wins. */}
      <source media={MEDIA_TABLET} srcSet={SRCSET_TABLET} sizes="100vw" type="image/webp" />
      <source media={MEDIA_MOBILE} srcSet={SRCSET_MOBILE} sizes="100vw" type="image/webp" />
      <img
        aria-hidden
        alt=""
        src={bg1920}
        srcSet={SRCSET_DESKTOP}
        sizes="100vw"
        decoding="async"
        fetchPriority="high"
        ref={img => {
          if (img?.complete) onReady?.()
        }}
        onLoad={onReady}
        onError={onReady}
        className="fixed inset-0 z-0 h-full w-full object-cover pointer-events-none select-none"
      />
    </picture>
  )
}
