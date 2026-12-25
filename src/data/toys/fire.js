import { blankGrid, clamp, randInt } from './grid.js'

const PALETTE = ' .:-=+*#%@'
const HOTTEST = PALETTE.length - 1
const COOL_CHANCE = 0.7

export const fire = {
  about: { ko: '모닥불이 탑니다.', en: 'A fire burns.' },
  rows: 14,
  tickMs: 70,
  color: 'error',
  create({ cols, rows }) {
    const heat = blankGrid(cols, rows, 0)
    return { cols, rows, heat: [...heat.slice(0, -1), Array(cols).fill(HOTTEST)] }
  },
  // Each cell takes the heat of a cell below it, a little to one side, and usually cools by one.
  step(state, { rand }) {
    const { cols, rows, heat } = state
    const next = heat.map((row, y) => (y === rows - 1 ? row : row.map((_, x) => {
      const below = heat[y + 1][clamp(x + randInt(rand, -1, 1), 0, cols - 1)]
      return Math.max(0, below - (rand() < COOL_CHANCE ? 1 : 0))
    })))
    return { ...state, heat: next }
  },
  draw: (state) => state.heat.map((row) => row.map((level) => PALETTE[level]).join('')),
}
