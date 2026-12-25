// Text screens that run inside the terminal, in the spirit of the classic TUI toys.
// A toy is { about, rows, tickMs, color, create({ cols, rows, rand, now }), step(state, { rand, now }), draw(state), isDone?(state) }.
// draw returns `rows` lines of `cols` characters. color names a key of the terminal theme.
import { pipes } from './pipes.js'
import { life } from './life.js'
import { donut } from './donut.js'
import { fire } from './fire.js'
import { aquarium } from './aquarium.js'
import { bonsai } from './bonsai.js'
import { clock } from './clock.js'
import { cava } from './cava.js'
import { btop } from './btop.js'
import { warp } from './warp.js'
import { install } from './install.js'
import { reboot } from './reboot.js'
import { own } from './grid.js'

export const TOYS = { pipes, life, donut, fire, aquarium, bonsai, clock, cava, btop, warp, install, reboot }

// Names the same toys go by elsewhere.
const ALIASES = { 'pipes.sh': 'pipes', conway: 'life', fish: 'aquarium', asciiquarium: 'aquarium', cbonsai: 'bonsai', 'tty-clock': 'clock', visualizer: 'cava', starfield: 'warp', npm: 'install' }

export const TOY_COMMANDS = [...Object.keys(TOYS), ...Object.keys(ALIASES)]
export const toyNameOf = (command) => (Object.hasOwn(TOYS, command) ? command : own(ALIASES, command) ?? null)
