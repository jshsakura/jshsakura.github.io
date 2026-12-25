const SEED_CHANCE = 0.3
const MAX_GENERATIONS = 400

const seed = (cols, rows, rand) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => rand() < SEED_CHANCE))

// One generation of Conway's rules on a board whose edges wrap around.
export function lifeStep(alive) {
  const rows = alive.length
  const cols = alive[0].length
  return alive.map((row, y) => row.map((isAlive, x) => {
    let count = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && alive[(y + dy + rows) % rows][(x + dx + cols) % cols]) count += 1
      }
    }
    return count === 3 || (isAlive && count === 2)
  }))
}

const isSame = (a, b) => a.every((row, y) => row.every((cell, x) => cell === b[y][x]))

export const life = {
  about: { ko: '콘웨이의 생명 게임입니다.', en: "Conway's game of life." },
  rows: 16,
  tickMs: 110,
  color: 'success',
  create: ({ cols, rows, rand }) => ({ cols, rows, alive: seed(cols, rows, rand), generation: 0 }),
  step(state, { rand }) {
    const next = lifeStep(state.alive)
    // A board that froze or ran long starts over.
    if (state.generation >= MAX_GENERATIONS || isSame(next, state.alive)) return { ...state, alive: seed(state.cols, state.rows, rand), generation: 0 }
    return { ...state, alive: next, generation: state.generation + 1 }
  },
  draw: (state) => state.alive.map((row) => row.map((isAlive) => (isAlive ? '█' : ' ')).join('')),
}
