import { memo } from 'react'
import { SPACES, tabOfSpace } from '../data/tabs'

// One glyph per agent state, as herdr draws them. Colour tells working and done apart.
const GLYPHS = { idle: '○', working: '●', blocked: '◉', done: '●' }

export function StateGlyph({ state }) {
  return <span className={`tui-glyph is-${state}`}>{GLYPHS[state] ?? '?'}</span>
}

export const Sidebar = memo(function Sidebar({ tabs, activeId, canAdd, onSelect, onSpace, onAdd }) {
  const activeTitle = tabs.find((tab) => tab.id === activeId)?.title
  return (
    <aside className="tui-side" aria-label="Sidebar">
      <div className="tui-side-scroll">
        <div className="tui-group">
          <div className="tui-head"><span>spaces</span><span>{SPACES.length}</span></div>
          {SPACES.map((space) => (
            <button
              key={space.name}
              type="button"
              className="tui-row"
              aria-current={space.cmd === activeTitle}
              onClick={() => onSpace(space)}
            >
              <span className="tui-glyph">{tabOfSpace(tabs, space) ? '▸' : ' '}</span>
              <b>{space.name}</b>
              <span className="tui-sub">$ {space.cmd}</span>
            </button>
          ))}
        </div>
        <div className="tui-group">
          <div className="tui-head"><span>agents</span><span>{tabs.length}</span></div>
          {tabs.map((tab, index) => (
            <button key={tab.id} type="button" className="tui-row" aria-current={tab.id === activeId} onClick={() => onSelect(tab.id)}>
              <StateGlyph state={tab.state} />
              <b>{tab.title}</b>
              <span className="tui-sub">{tab.state} · {tab.kind} · {index + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="tui-side-foot">
        <button type="button" disabled={!canAdd} onClick={onAdd}>+ new agent</button>
      </div>
    </aside>
  )
})

export const PaneTabs = memo(function PaneTabs({ tabs, activeId, canAdd, onSelect, onClose, onAdd }) {
  return (
    <div className="tui-tabs" role="tablist">
      {tabs.map((tab, index) => (
        <button key={tab.id} type="button" role="tab" aria-selected={tab.id === activeId} className="tui-tab" onClick={() => onSelect(tab.id)}>
          <span>{index + 1}</span>
          <StateGlyph state={tab.state} />
          <span>{tab.title}</span>
          {tabs.length > 1 && (
            <span
              className="tui-tab-x"
              role="button"
              aria-label={`Close tab ${index + 1}`}
              onClick={(e) => { e.stopPropagation(); onClose(tab.id) }}
            >
              ×
            </span>
          )}
        </button>
      ))}
      <button type="button" className="tui-tab is-add" aria-label="New tab" disabled={!canAdd} onClick={onAdd}>+</button>
    </div>
  )
})

const HINTS = [
  { keys: 'c', label: 'new', action: 'new' },
  { keys: 'x', label: 'close', action: 'close' },
  { keys: 'n/p', label: 'switch', action: 'next' },
  { keys: '1-9', label: 'jump', action: null, isWideOnly: true },
  { keys: 'b', label: 'sidebar', action: 'sidebar' },
  { keys: '?', label: 'keys', action: 'keys', isWideOnly: true },
]

// The bottom row. It lists what follows the ctrl+b prefix and lights up while the prefix is armed.
export const HintLine = memo(function HintLine({ tabs, isArmed, onAction }) {
  const count = (state) => tabs.filter((tab) => tab.state === state).length
  return (
    <div className={`tui-hint${isArmed ? ' is-armed' : ''}`}>
      <span className="tui-hint-session">{isArmed ? '^b …' : 'devterminal'}</span>
      <span className="tui-hint-keys">
        <span className="is-wide-only">^b then</span>
        {HINTS.map((hint) => (
          <button
            key={hint.keys}
            type="button"
            className={hint.isWideOnly ? 'is-wide-only' : undefined}
            disabled={!hint.action}
            onClick={() => onAction(hint.action)}
          >
            <kbd>{hint.keys}</kbd>{hint.label}
          </button>
        ))}
      </span>
      <span className="tui-hint-count">
        {count('blocked') > 0 && <span><StateGlyph state="blocked" />{count('blocked')} blocked</span>}
        {count('done') > 0 && <span><StateGlyph state="done" />{count('done')} done</span>}
        <span><StateGlyph state={count('working') ? 'working' : 'idle'} />{count('working')} working</span>
      </span>
    </div>
  )
})
