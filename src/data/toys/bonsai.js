import { blankGrid, toRows, stamp, randInt } from './grid.js'

const BRANCH_CHANCE = 0.35
const LEAF_CHANCE = 0.7

// Leaves fill the free cells around the end of a branch. It changes the grid it is given.
function growLeaves(cells, tip, rand) {
  for (let dy = -1; dy <= 0; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const row = cells[tip.y + dy]
      if (row && row[tip.x + dx] === ' ' && rand() < LEAF_CHANCE) row[tip.x + dx] = '&'
    }
  }
}

export const bonsai = {
  about: { ko: '분재가 자랍니다.', en: 'A bonsai grows.' },
  rows: 16,
  tickMs: 90,
  color: 'success',
  create({ cols, rows, rand }) {
    const cells = blankGrid(cols, rows)
    const middle = Math.floor(cols / 2)
    stamp(cells, middle - 5, rows - 2, '(_________)')
    stamp(cells, middle - 4, rows - 1, '\\_______/')
    const span = rows - 6 + randInt(rand, 0, 2)
    return { cols, rows, cells, tips: [{ x: middle, y: rows - 3, dx: 0, life: span, span, isTrunk: true }], isDone: false }
  },
  step(state, { rand }) {
    if (state.tips.length === 0) return state.isDone ? state : { ...state, isDone: true }
    const { cols } = state
    const cells = state.cells.map((row) => row.slice())
    const tips = []
    state.tips.forEach((tip) => {
      if (tip.life <= 0 || tip.y < 1 || tip.x < 2 || tip.x > cols - 3) {
        growLeaves(cells, tip, rand)
        return
      }
      const dx = tip.isTrunk ? (rand() < 0.6 ? 0 : rand() < 0.5 ? -1 : 1) : tip.dx
      const dy = tip.isTrunk || rand() < 0.5 ? -1 : 0
      cells[tip.y][tip.x] = dy === 0 ? '~' : dx < 0 ? '\\' : dx > 0 ? '/' : '|'
      tips.push({ ...tip, x: tip.x + dx, y: tip.y + dy, life: tip.life - 1 })
      if (tip.isTrunk && tip.life < tip.span * 0.75 && rand() < BRANCH_CHANCE) {
        const side = rand() < 0.5 ? -1 : 1
        tips.push({ x: tip.x + side, y: tip.y, dx: side, life: randInt(rand, 4, 8), span: 0, isTrunk: false })
      }
    })
    return { ...state, cells, tips }
  },
  isDone: (state) => state.isDone,
  draw: (state) => toRows(state.cells),
}
