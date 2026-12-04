// Single word with glow on hover (CSS-only — see .glow-hover in index.css)
export function GlowWord({
  children,
  className = '',
}: {
  children: string
  className?: string
}) {
  return <span className={`glow-hover inline-block cursor-default mr-[0.3em] ${className}`}>{children}</span>
}

// Splits a string into per-word GlowWord spans
export function W({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text
        .split(' ')
        .filter(Boolean)
        .map((word, i) => (
          <GlowWord key={i} className={className}>
            {word}
          </GlowWord>
        ))}
    </>
  )
}
