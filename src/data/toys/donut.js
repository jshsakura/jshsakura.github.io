import { blankGrid, toRows } from './grid.js'

const SHADES = '.,-~:;=!*#$@'
const TWO_PI = Math.PI * 2
// The classic spinning torus was drawn for an 80 by 22 screen; other sizes scale from that.
const BASE_COLS = 80
const BASE_ROWS = 22

export const donut = {
  about: { ko: '도넛이 돕니다.', en: 'A donut spins.' },
  rows: 18,
  tickMs: 60,
  color: 'accent',
  create: ({ cols, rows }) => ({ cols, rows, a: 1, b: 1 }),
  step: (state) => ({ ...state, a: state.a + 0.07, b: state.b + 0.03 }),
  draw({ cols, rows, a, b }) {
    const out = blankGrid(cols, rows)
    const depth = blankGrid(cols, rows, 0)
    const scale = Math.min(cols / BASE_COLS, rows / BASE_ROWS)
    const sinA = Math.sin(a), cosA = Math.cos(a), sinB = Math.sin(b), cosB = Math.cos(b)
    for (let theta = 0; theta < TWO_PI; theta += 0.07) {
      const cosT = Math.cos(theta), sinT = Math.sin(theta)
      for (let phi = 0; phi < TWO_PI; phi += 0.03) {
        const sinP = Math.sin(phi), cosP = Math.cos(phi)
        const ring = cosT + 2
        const near = 1 / (sinP * ring * sinA + sinT * cosA + 5)
        const tilt = sinP * ring * cosA - sinT * sinA
        const x = Math.floor(cols / 2 + 30 * scale * near * (cosP * ring * cosB - tilt * sinB))
        const y = Math.floor(rows / 2 + 15 * scale * near * (cosP * ring * sinB + tilt * cosB))
        if (x < 0 || y < 0 || x >= cols || y >= rows || near <= depth[y][x]) continue
        const light = Math.floor(8 * ((sinT * sinA - sinP * cosT * cosA) * cosB - sinP * cosT * sinA - sinT * cosA - cosP * cosT * sinB))
        depth[y][x] = near
        out[y][x] = SHADES[Math.max(0, light)]
      }
    }
    return toRows(out)
  },
}
