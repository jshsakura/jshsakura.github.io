import { fit, clamp } from './grid.js'

const EIGHTHS = ' ▁▂▃▄▅▆▇█'
const RETARGET_CHANCE = 0.3
const EASE = 0.4

export const cava = {
  about: { ko: '소리 없는 음악 막대입니다.', en: 'Music bars without the music.' },
  rows: 10,
  tickMs: 80,
  color: 'accent',
  create({ cols, rows, rand }) {
    const count = Math.floor(cols / 2)
    return { cols, rows, levels: Array.from({ length: count }, () => rand()), targets: Array.from({ length: count }, () => rand()) }
  },
  step(state, { rand }) {
    const targets = state.targets.map((target) => (rand() < RETARGET_CHANCE ? rand() : target))
    const levels = state.levels.map((level, index) => level + (targets[index] - level) * EASE)
    return { ...state, levels, targets }
  },
  draw({ cols, rows, levels }) {
    return Array.from({ length: rows }, (_, row) => {
      const fromBottom = rows - 1 - row
      return fit(levels.map((level) => `${EIGHTHS[clamp(Math.round((level * rows - fromBottom) * 8), 0, 8)]} `).join(''), cols)
    })
  },
}
