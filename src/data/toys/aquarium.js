import { blankGrid, toRows, stamp, pick, randInt } from './grid.js'

const SWIM_RIGHT = ['><>', "><((('>", '>=>']
const SWIM_LEFT = ['<><', "<')))><", '<=<']
const BUBBLE_CHANCE = 0.15
const WEED_EVERY = 9

function newFish(cols, rows, rand, isEntering) {
  const dir = rand() < 0.5 ? 1 : -1
  const shape = pick(dir > 0 ? SWIM_RIGHT : SWIM_LEFT, rand)
  const x = isEntering ? (dir > 0 ? -shape.length : cols) : randInt(rand, 0, cols - 1)
  return { dir, shape, x, y: randInt(rand, 1, rows - 3), speed: 0.4 + rand() * 0.8 }
}

export const aquarium = {
  about: { ko: '물고기가 헤엄칩니다.', en: 'Fish swim by.' },
  rows: 14,
  tickMs: 110,
  color: 'prompt',
  create: ({ cols, rows, rand }) => ({
    cols, rows, tick: 0, bubbles: [],
    fish: Array.from({ length: Math.max(3, Math.floor(cols / 12)) }, () => newFish(cols, rows, rand, false)),
  }),
  step(state, { rand }) {
    const { cols, rows } = state
    const fish = state.fish.map((each) => {
      const x = each.x + each.dir * each.speed
      return x > cols || x < -each.shape.length ? newFish(cols, rows, rand, true) : { ...each, x }
    })
    const risen = state.bubbles.map((bubble) => (state.tick % 2 === 0 ? { ...bubble, y: bubble.y - 1 } : bubble)).filter((bubble) => bubble.y > 0)
    const bubbles = rand() < BUBBLE_CHANCE ? [...risen, { x: randInt(rand, 0, cols - 1), y: rows - 2 }] : risen
    return { ...state, fish, bubbles, tick: state.tick + 1 }
  },
  draw({ cols, rows, fish, bubbles, tick }) {
    const grid = blankGrid(cols, rows)
    for (let x = 0; x < cols; x++) {
      grid[0][x] = (x + Math.floor(tick / 3)) % 6 < 3 ? '~' : '^'
      grid[rows - 1][x] = '.'
      if (x % WEED_EVERY === 4) {
        grid[rows - 2][x] = (Math.floor(tick / 8) + x) % 2 ? '(' : ')'
        grid[rows - 3][x] = (Math.floor(tick / 8) + x) % 2 ? ')' : '('
      }
    }
    bubbles.forEach((bubble) => stamp(grid, bubble.x, bubble.y, bubble.y % 2 ? 'o' : '°'))
    fish.forEach((each) => stamp(grid, Math.floor(each.x), each.y, each.shape))
    return toRows(grid)
  },
}
