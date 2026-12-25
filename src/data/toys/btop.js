import { fit, clamp } from './grid.js'

const CORE_COUNT = 4
const SHOWN_PROCESSES = 6
const PROCESSES = ['coffee --refill', 'procrastinated', 'tab-hoarder', 'rm -rf doubts', 'npm install universe', 'vim (cannot exit)', 'deadline-watcher', 'meetingd', 'stackoverflow-sync', 'sheepcat --nap']
const two = (value) => String(value).padStart(2, '0')
const drift = (rand, size) => (rand() - 0.5) * size

const bar = (share, width) => `[${'|'.repeat(Math.round(share * width)).padEnd(width)}]`
const percent = (share) => `${String(Math.round(share * 100)).padStart(3)}%`

export const btop = {
  about: { ko: '이 터미널이 요즘 바쁜 이유입니다.', en: 'Why this terminal is so busy.' },
  rows: CORE_COUNT + SHOWN_PROCESSES + 4,
  tickMs: 400,
  color: 'fg',
  create: ({ cols, rows, rand }) => ({
    cols, rows, tick: 0,
    cores: Array.from({ length: CORE_COUNT }, () => rand()),
    memory: 0.4 + rand() * 0.3,
    processes: PROCESSES.map((name, index) => ({ pid: 101 + index * 37, name, cpu: rand() * 20 })),
  }),
  step: (state, { rand }) => ({
    ...state,
    tick: state.tick + 1,
    cores: state.cores.map((core) => clamp(core + drift(rand, 0.3), 0.02, 1)),
    memory: clamp(state.memory + drift(rand, 0.02), 0.2, 0.95),
    processes: state.processes.map((each) => ({ ...each, cpu: clamp(each.cpu + drift(rand, 8), 0, 99) })),
  }),
  draw({ cols, tick, cores, memory, processes }) {
    const width = clamp(cols - 14, 10, 40)
    const seconds = Math.floor((tick * btop.tickMs) / 1000)
    const busiest = [...processes].sort((a, b) => b.cpu - a.cpu).slice(0, SHOWN_PROCESSES)
    return [
      ` devterminal · up ${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)} · tasks ${processes.length}`,
      ...cores.map((core, index) => ` cpu${index} ${bar(core, width)} ${percent(core)}`),
      ` mem  ${bar(memory, width)} ${percent(memory)}`,
      '',
      '   PID  CPU%  COMMAND',
      ...busiest.map((each) => ` ${String(each.pid).padStart(5)} ${each.cpu.toFixed(1).padStart(5)}  ${each.name}`),
    ].map((line) => fit(line, cols))
  },
}
