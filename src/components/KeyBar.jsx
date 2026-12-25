import { memo, useState } from 'react'
import { SPACES } from '../data/tabs'

// The sidebar already lists these, so they fold away while it is open on a wide screen.
const SPACE_COMMANDS = new Set(SPACES.map((space) => space.cmd))

// Quick keys under the terminal. Each group is a row of related commands.
const KEY_GROUPS = [
  [{ cmd: 'help', isAccent: true }],
  [{ cmd: 'whoami' }, { cmd: 'skills' }, { cmd: 'career' }, { cmd: 'projects' }, { cmd: 'contact' }, { cmd: 'resume' }],
  [{ cmd: 'neofetch' }, { cmd: 'theme' }, { cmd: 'fortune' }, { cmd: 'matrix' }, { cmd: 'toys' }],
  [{ cmd: 'tab new', label: 'tab +' }, { cmd: 'clear' }],
]

function KeyBar({ onCommand, isSideOn = false }) {
  // { cmd, n }: n changes on every press so the same key can flash twice in a row.
  const [fired, setFired] = useState(null)

  const press = (cmd) => {
    setFired((prev) => ({ cmd, n: (prev?.n ?? 0) + 1 }))
    onCommand(cmd)
  }

  return (
    <div className={`tm-keys${isSideOn ? ' has-side' : ''}`}>
      {KEY_GROUPS.map((group) => (
        <div key={group[0].cmd} className="tm-key-group">
          {group.map(({ cmd, label, isAccent }) => (
            <button
              key={fired?.cmd === cmd ? `${cmd}-${fired.n}` : cmd}
              type="button"
              className={`tm-key${isAccent ? ' is-accent' : ''}${SPACE_COMMANDS.has(cmd) ? ' is-space' : ''}${fired?.cmd === cmd ? ' is-fired' : ''}`}
              onClick={() => press(cmd)}
            >
              {label ?? cmd}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export default memo(KeyBar)
