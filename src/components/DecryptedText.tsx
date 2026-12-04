// Scramble-then-reveal text effect, adapted from reactbits.dev DecryptedText
// and trimmed to the one mode this site uses: reveal left-to-right, one
// character every `speed` ms, once, the first time the text scrolls into view.
import { useEffect, useRef, useState } from 'react'

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+'

function scramble(text: string, revealed: number) {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    out += i < revealed || text[i] === ' ' ? text[i] : CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]
  }
  return out
}

interface DecryptedTextProps {
  text: string
  /** Milliseconds per revealed character. */
  speed?: number
  className?: string
  encryptedClassName?: string
  /** Hold the effect until true (e.g. while a preloader covers the page). */
  start?: boolean
}

export default function DecryptedText({
  text,
  speed = 50,
  className = '',
  encryptedClassName = '',
  start = true,
}: DecryptedTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(text)
  // null = idle (plain text); a number = characters revealed so far.
  const [revealed, setRevealed] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !start) return

    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        let count = 0
        setRevealed(0)
        timer = setInterval(() => {
          count++
          if (count > text.length) {
            clearInterval(timer)
            setRevealed(null)
            setDisplay(text)
            return
          }
          setRevealed(count)
          setDisplay(scramble(text, count))
        }, speed)
      },
      { threshold: 0.1 }
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [text, speed, start])

  return (
    <span ref={ref} style={{ display: 'inline-block', whiteSpace: 'pre-wrap' }}>
      <span className="sr-only">{text}</span>
      {/* Layout always uses the real characters; a scrambled glyph is painted
          on top without taking space. Random glyphs have different widths, so
          letting them into the flow would nudge every following letter each
          tick — which Lighthouse counts as layout shift (CLS). */}
      <span aria-hidden="true">
        {text.split('').map((char, i) => {
          const shown = display[i] ?? char
          const cls = revealed === null || i < revealed ? className : encryptedClassName
          if (shown === char) {
            return <span key={i} className={cls}>{char}</span>
          }
          return (
            <span key={i} className={`relative ${cls}`}>
              <span className="invisible">{char}</span>
              <span className="absolute left-1/2 top-0 -translate-x-1/2">{shown}</span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
