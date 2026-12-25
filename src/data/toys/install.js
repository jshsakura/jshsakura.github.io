import { fit } from './grid.js'

const PACKAGES = ['left-pad', 'is-odd', 'is-even', 'coffee-script-for-real', 'node_modules-of-node_modules', 'deadline-polyfill', 'works-on-my-machine', 'yak-shaver']
const TICKS_PER_PACKAGE = 10
const BAR_WIDTH = 16
const SPINNER = '|/-\\'
const LAST_TICK = PACKAGES.length * TICKS_PER_PACKAGE

export const install = {
  about: { ko: '꼭 필요한 패키지를 설치합니다.', en: 'Installs packages you really need.' },
  rows: PACKAGES.length + 2,
  tickMs: 70,
  color: 'fg',
  create: ({ cols, rows }) => ({ cols, rows, tick: 0 }),
  step: (state) => (state.tick >= LAST_TICK ? state : { ...state, tick: state.tick + 1 }),
  isDone: (state) => state.tick >= LAST_TICK,
  draw({ cols, tick }) {
    const finished = Math.floor(tick / TICKS_PER_PACKAGE)
    const share = (tick % TICKS_PER_PACKAGE) / TICKS_PER_PACKAGE
    const lines = PACKAGES.map((name, index) => {
      if (index < finished) return `✓ ${name}`
      if (index > finished) return ''
      return `${SPINNER[tick % SPINNER.length]} ${name} [${'#'.repeat(Math.round(share * BAR_WIDTH)).padEnd(BAR_WIDTH)}] ${Math.round(share * 100)}%`
    })
    const summary = finished >= PACKAGES.length ? 'added 1337 packages. 0 vulnerabilities (trust me).' : ''
    return [...lines, '', summary].map((line) => fit(line, cols))
  },
}
