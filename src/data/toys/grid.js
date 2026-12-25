// Small helpers for the text screens. A screen is `rows` lines of exactly `cols` characters.
export const fit = (line, cols) => (line.length >= cols ? line.slice(0, cols) : line.padEnd(cols))
export const center = (line, cols) => fit(' '.repeat(Math.max(0, Math.floor((cols - line.length) / 2))) + line, cols)
export const blankGrid = (cols, rows, fill = ' ') => Array.from({ length: rows }, () => Array(cols).fill(fill))
export const toRows = (grid) => grid.map((row) => row.join(''))
export const pick = (list, rand) => list[Math.floor(rand() * list.length)]
export const randInt = (rand, min, max) => min + Math.floor(rand() * (max - min + 1))
// A lookup that ignores inherited names: a visitor may type "constructor" or "toString" as a command.
export const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined)
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Writes text into a grid the caller has just made (it changes that grid). Spaces in the text are see-through.
export function stamp(grid, x, y, text) {
  const row = grid[Math.round(y)]
  if (!row) return
  const start = Math.round(x)
  for (let i = 0; i < text.length; i++) {
    const at = start + i
    if (at >= 0 && at < row.length && text[i] !== ' ') row[at] = text[i]
  }
}
