import { memo, useState } from 'react'

// Quick keys under the terminal. Each group is a row of related commands.
const KEY_GROUPS = [
  [{ cmd: 'help', isAccent: true }],
  [{ cmd: 'whoami' }, { cmd: 'skills' }, { cmd: 'career' }, { cmd: 'projects' }, { cmd: 'contact' }, { cmd: 'resume' }],
  [{ cmd: 'neofetch' }, { cmd: 'theme' }, { cmd: 'fortune' }, { cmd: 'matrix' }, { cmd: 'toys' }],
  [{ cmd: 'tab new', label: 'tab +' }, { cmd: 'clear' }],
]

function KeyBar({ onCommand }) {
  // { cmd, n }: n changes on every press so the same key can flash twice in a row.
  const [fired, setFired] = useState(null)

  const press = (cmd) => {
    setFired((prev) => ({ cmd, n: (prev?.n ?? 0) + 1 }))
    onCommand(cmd)
  }

  return (
    <div className="tm-keys">
      {KEY_GROUPS.map((group) => (
        <div key={group[0].cmd} className="tm-key-group">
          {group.map(({ cmd, label, isAccent }) => (
            <button
              key={fired?.cmd === cmd ? `${cmd}-${fired.n}` : cmd}
              type="button"
              className={`tm-key${isAccent ? ' is-accent' : ''}${fired?.cmd === cmd ? ' is-fired' : ''}`}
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
