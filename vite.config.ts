import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { visualizer } from 'rollup-plugin-visualizer'

// No manualChunks on purpose. The previous hand-written chunk map grouped
// modules by loose `id.includes()` matches, which pulled modules shared with
// React into the `three` chunk — so vendor.js statically imported three.js and
// index.html modulepreloaded ~970 kB of Three.js on the critical path.
// The bundler's automatic splitting already follows the `lazy()` boundaries
// in App.tsx, which keeps Three.js / gsap / emailjs out of the entry.
// Critical assets the browser would otherwise discover late:
// - Fonts are referenced from CSS (HTML -> CSS -> font). Preload the two latin
//   variable fonts so they download in parallel with the CSS. Other subsets
//   stay lazy via unicode-range.
// - The background photo is rendered by React (HTML -> JS -> img) and is
//   usually the LCP element. Preload it with the same srcset/sizes as
//   StaticBackdrop so the browser picks the identical file.
function preloadCriticalAssets(): Plugin {
  return {
    name: 'preload-critical-assets',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {})
        const fonts = files
          .filter(f => /(inter|space-grotesk)-latin-wght-normal-[\w-]+\.woff2$/.test(f))
          .map(f => ({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head' as const,
          }))
        // One preload per art-directed variant. The media queries must be
        // mutually exclusive so only one variant downloads; together they
        // match StaticBackdrop's <picture> sources (tablet, mobile, desktop).
        const bgVariants = [
          { prefix: 'bg-dev-tablet-', media: '(orientation: portrait) and (min-width: 768px)' },
          { prefix: 'bg-dev-mobile-', media: '(orientation: portrait) and (max-width: 767.98px)' },
          { prefix: 'bg-dev-', media: '(orientation: landscape)' },
        ]
        const bgTags = bgVariants.flatMap(({ prefix, media }) => {
          const re = new RegExp(`(?:^|/)${prefix}(\\d+)-[\\w-]+\\.webp$`)
          const bg = files
            .map(f => ({ f, w: re.exec(f)?.[1] }))
            .filter((x): x is { f: string; w: string } => !!x.w)
            .sort((a, b) => Number(a.w) - Number(b.w))
          return bg.length
            ? [{
                tag: 'link',
                attrs: {
                  rel: 'preload',
                  as: 'image',
                  type: 'image/webp',
                  media,
                  imagesrcset: bg.map(x => `/${x.f} ${x.w}w`).join(', '),
                  imagesizes: '100vw',
                  fetchpriority: 'high',
                },
                injectTo: 'head' as const,
              }]
            : []
        })
        return [...bgTags, ...fonts]
      },
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    preloadCriticalAssets(),
    process.env.ANALYZE && visualizer({ filename: 'stats.html', gzipSize: true, brotliSize: true, open: true }),
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
    // Three.js is lazy-loaded and legitimately large; don't warn about it.
    chunkSizeWarningLimit: 1100,
  },
})
