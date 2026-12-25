import { memo } from 'react'

// Fixed pseudo-random spread, so the pieces do not jump when the window re-renders.
const spread = (count, make) => Array.from({ length: count }, (_, index) => make(index))
const FLAKES = spread(26, (index) => ({
  char: index % 3 === 0 ? '*' : '·',
  style: { left: `${(index * 37) % 100}%`, animationDuration: `${7 + ((index * 13) % 7)}s`, animationDelay: `${-((index * 17) % 100) / 10}s` },
}))
const DROPS = spread(44, (index) => ({
  style: { left: `${(index * 29) % 108}%`, animationDuration: `${0.7 + ((index * 7) % 5) / 10}s`, animationDelay: `${-((index * 11) % 20) / 10}s` },
}))
const STARS = spread(34, (index) => ({
  char: index % 5 === 0 ? '+' : '·',
  style: { left: `${(index * 41) % 100}%`, top: `${(index * 23) % 92}%`, animationDuration: `${3 + ((index * 7) % 4)}s`, animationDelay: `${-((index * 13) % 30) / 10}s` },
}))
const PIECES = { snow: FLAKES, rain: DROPS, storm: DROPS, stars: STARS }

// The sky over the sheet: snow, rain, storm, stars, fog, cloud or a clear day. It never takes a click.
export const Sky = memo(function Sky({ kind }) {
  return (
    <div className={`fx-sky is-${kind}`} aria-hidden="true">
      {(PIECES[kind] ?? []).map((piece, index) => <span key={index} style={piece.style}>{piece.char}</span>)}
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
