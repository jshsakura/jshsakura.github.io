import { memo } from 'react'

const FLAKE_COUNT = 26
// Fixed pseudo-random spread, so the flakes do not jump when the window re-renders.
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  duration: `${7 + ((index * 13) % 7)}s`,
  delay: `${-((index * 17) % 100) / 10}s`,
  char: index % 3 === 0 ? '*' : '·',
}))

export const Snow = memo(function Snow() {
  return (
    <div className="fx-snow" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span key={index} style={{ left: flake.left, animationDuration: flake.duration, animationDelay: flake.delay }}>{flake.char}</span>
      ))}
    </div>
  )
})

// A cat that walks along the hint line once. onDone tells the window it has left.
export function WalkingCat({ onDone }) {
  return (
    <div className="fx-cat" aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone() }}>
      <span>~=^..^=</span>
    </div>
  )
}
