import { fit } from './grid.js'

const LINES = [
  'Broadcast message from visitor@devterminal:',
  'The system is going down for reboot NOW!',
  '',
  '[  OK  ] Stopped Coffee Daemon.',
  '[  OK  ] Unmounted ~/doubts.',
  '[  OK  ] Reached target Power-Off.',
  '',
  'BIOS v4.2  memory check ... 640K ought to be enough',
  '[  OK  ] Started Coffee Daemon.',
  '[  OK  ] Mounted /dev/ideas.',
  '[FAILED] Failed to start sleep-schedule.service.',
  '[  OK  ] Started Imposter Syndrome Suppressor.',
  '[  OK  ] Reached target Graphical Interface.',
  '',
  'devterminal login: visitor (automatic login)',
  'Welcome back.',
]
const TICKS_PER_LINE = 3
const shownOf = (tick) => Math.min(LINES.length, Math.floor(tick / TICKS_PER_LINE) + 1)

export const reboot = {
  about: { ko: '껐다 켭니다. 대개 이걸로 고쳐집니다.', en: 'Turns it off and on again. That usually fixes it.' },
  rows: 10,
  tickMs: 110,
  color: 'fg',
  create: ({ cols, rows }) => ({ cols, rows, tick: 0 }),
  step: (state) => (shownOf(state.tick) >= LINES.length ? state : { ...state, tick: state.tick + 1 }),
  isDone: (state) => shownOf(state.tick) >= LINES.length,
  draw({ cols, rows, tick }) {
    const shown = LINES.slice(0, shownOf(tick)).slice(-rows)
    return Array.from({ length: rows }, (_, index) => fit(shown[index] ?? '', cols))
  },
}
