import { useState, useEffect, memo } from 'react'
import ThemeSheet from './ThemeSheet'
import { TerminalIcon, GlobeIcon, PaletteIcon, SidebarIcon } from './icons'
import { useLanguage } from '../i18n/useLanguage'
import { uiStrings } from '../i18n/strings'

const TICK_MS = 1000
const pad = (value) => String(value).padStart(2, '0')

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), TICK_MS)
    return () => clearInterval(id)
  }, [])
  return <span className="tm-clock">{pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}</span>
}

function WindowLights({ isMaximized, onWindow }) {
  const stroke = { stroke: 'rgba(0,0,0,0.75)', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
  return (
    <div className="tm-lights">
      <button type="button" className="tm-light" style={{ background: '#ff5f57' }} title="Close" onClick={() => onWindow('closed')}>
        <svg viewBox="0 0 12 12" width="8" height="8"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" {...stroke} /></svg>
      </button>
      <button type="button" className="tm-light" style={{ background: '#febc2e' }} title="Minimize" onClick={() => onWindow('minimized')}>
        <svg viewBox="0 0 12 12" width="8" height="8"><path d="M3 6h6" {...stroke} /></svg>
      </button>
      <button
        type="button"
        className="tm-light is-max"
        style={{ background: '#28c840' }}
        title={isMaximized ? 'Restore' : 'Maximize'}
        onClick={() => onWindow(isMaximized ? 'normal' : 'maximized')}
      >
        <svg viewBox="0 0 12 12" width="8" height="8">
          <path d={isMaximized ? 'M4 4h4v4H4z' : 'M3.5 8.5v-5h5M8.5 3.5v5h-5'} {...stroke} />
        </svg>
      </button>
    </div>
  )
}

// The frame's top row: window lights, the host tab that rises out of the sheet, and the tiles on the right.
// Session tabs are not here. They live inside the sheet, drawn by the terminal UI.
function WindowStrip({
  isMaximized, isSideOn, themeName, isSheetOpen,
  onWindow, onCommand, onToggleSide, onToggleSheet, onThemePreview, onThemePick,
}) {
  const { lang } = useLanguage()
  const nextLang = lang === 'ko' ? 'en' : 'ko'
  const chrome = uiStrings[lang].chrome

  return (
    <div className="tm-strip">
      <WindowLights isMaximized={isMaximized} onWindow={onWindow} />
      <div className="tm-tabs">
        <div className="tm-tab" aria-selected="true">
          <TerminalIcon className="tm-tab-icon" />
          <span className="tm-tab-label">devterminal</span>
        </div>
      </div>
      <div className="tm-actions">
        <span className="tm-link" title="online" />
        <Clock />
        <button type="button" className="tm-tile" title={chrome.sidebar} aria-label={chrome.sidebar} aria-pressed={isSideOn} onClick={onToggleSide}>
          <SidebarIcon />
        </button>
        <button
          type="button"
          className="tm-tile is-wide"
          title={chrome.language}
          aria-label={chrome.language}
          onClick={() => onCommand(`lang ${nextLang}`)}
        >
          <GlobeIcon />
          {nextLang.toUpperCase()}
        </button>
        <button
          key={themeName}
          type="button"
          className="tm-tile is-pop"
          title={chrome.theme}
          aria-label={chrome.theme}
          aria-expanded={isSheetOpen}
          onClick={onToggleSheet}
        >
          <PaletteIcon />
        </button>
        {isSheetOpen && (
          <ThemeSheet current={themeName} onPreview={onThemePreview} onPick={onThemePick} onClose={onToggleSheet} />
        )}
      </div>
    </div>
  )
}

export default memo(WindowStrip)
