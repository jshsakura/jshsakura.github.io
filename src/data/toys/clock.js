import { center } from './grid.js'

const FONT = {
  0: ['███', '█ █', '█ █', '█ █', '███'], 1: ['  █', '  █', '  █', '  █', '  █'], 2: ['███', '  █', '███', '█  ', '███'],
  3: ['███', '  █', '███', '  █', '███'], 4: ['█ █', '█ █', '███', '  █', '  █'], 5: ['███', '█  ', '███', '  █', '███'],
  6: ['███', '█  ', '███', '█ █', '███'], 7: ['███', '  █', '  █', '  █', '  █'], 8: ['███', '█ █', '███', '█ █', '███'],
  9: ['███', '█ █', '███', '  █', '███'], ':': [' ', '█', ' ', '█', ' '],
}
const GLYPH_ROWS = 5
const two = (value) => String(value).padStart(2, '0')

export const timeText = (date) => `${two(date.getHours())}:${two(date.getMinutes())}:${two(date.getSeconds())}`

export const clock = {
  about: { ko: '큰 숫자 시계입니다.', en: 'A clock in big digits.' },
  rows: 9,
  tickMs: 250,
  color: 'prompt',
  create: ({ cols, rows, now }) => ({ cols, rows, now }),
  step: (state, { now }) => ({ ...state, now }),
  draw({ cols, now }) {
    const date = new Date(now)
    const digits = Array.from({ length: GLYPH_ROWS }, (_, row) => center([...timeText(date)].map((char) => FONT[char][row]).join(' '), cols))
    const blank = ' '.repeat(cols)
    return [blank, ...digits, blank, center(date.toDateString(), cols), blank]
  },
}
