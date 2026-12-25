import { blankGrid, toRows, randInt } from './grid.js'

// Directions: 0 up, 1 right, 2 down, 3 left.
const MOVES = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }]
// The piece for a cell, keyed by the side the pipe comes in from and the side it leaves by.
const GLYPHS = { '02': '┃', '20': '┃', '13': '━', '31': '━', '01': '┗', '10': '┗', '03': '┛', '30': '┛', '21': '┏', '12': '┏', '23': '┓', '32': '┓' }
const HEAD_COUNT = 3
const TURN_CHANCE = 0.18
const CLEAR_AFTER_TICKS = 700

const newHead = (cols, rows, rand) => ({ x: randInt(rand, 0, cols - 1), y: randInt(rand, 0, rows - 1), dir: randInt(rand, 0, 3) })

export const pipes = {
  about: { ko: '파이프가 화면을 채워 갑니다.', en: 'Pipes fill the screen.' },
  rows: 16,
  tickMs: 55,
  color: 'prompt',
  create: ({ cols, rows, rand }) => ({ cols, rows, cells: blankGrid(cols, rows), heads: Array.from({ length: HEAD_COUNT }, () => newHead(cols, rows, rand)), age: 0 }),
  step(state, { rand }) {
    const { cols, rows } = state
    const isFull = state.age >= CLEAR_AFTER_TICKS
    const cells = isFull ? blankGrid(cols, rows) : state.cells.map((row) => row.slice())
    const heads = state.heads.map((head) => {
      const roll = rand()
      const dir = roll < TURN_CHANCE / 2 ? (head.dir + 1) % 4 : roll < TURN_CHANCE ? (head.dir + 3) % 4 : head.dir
      cells[head.y][head.x] = GLYPHS[`${(head.dir + 2) % 4}${dir}`]
      const x = head.x + MOVES[dir].x
      const y = head.y + MOVES[dir].y
      return x < 0 || y < 0 || x >= cols || y >= rows ? newHead(cols, rows, rand) : { x, y, dir }
    })
    return { ...state, cells, heads, age: isFull ? 0 : state.age + 1 }
  },
  draw: (state) => toRows(state.cells),
}
