import { blankGrid, toRows } from './grid.js'

const STAR_COUNT = 110
// How far a star at the edge of the field is thrown from the centre.
const SPREAD = 0.3
const SPEED = 0.025
const NEAREST = 0.04

const newStar = (rand, z) => ({ x: rand() * 2 - 1, y: rand() * 2 - 1, z })
const glyphOf = (z) => (z > 0.66 ? '.' : z > 0.33 ? '+' : '*')

export const warp = {
  about: { ko: '별 사이를 날아갑니다.', en: 'Fly through the stars.' },
  rows: 16,
  tickMs: 50,
  color: 'fg',
  create: ({ cols, rows, rand }) => ({ cols, rows, stars: Array.from({ length: STAR_COUNT }, () => newStar(rand, NEAREST + rand() * (1 - NEAREST))) }),
  step: (state, { rand }) => ({
    ...state,
    stars: state.stars.map((star) => (star.z - SPEED < NEAREST ? newStar(rand, 1) : { ...star, z: star.z - SPEED })),
  }),
  draw({ cols, rows, stars }) {
    const grid = blankGrid(cols, rows)
    stars.forEach((star) => {
      const x = Math.round(cols / 2 + (star.x / star.z) * SPREAD * (cols / 2))
      const y = Math.round(rows / 2 + (star.y / star.z) * SPREAD * (rows / 2))
      if (x >= 0 && y >= 0 && x < cols && y < rows) grid[y][x] = glyphOf(star.z)
    })
    return toRows(grid)
  },
}
