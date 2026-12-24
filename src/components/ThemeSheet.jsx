import { useEffect } from 'react'
import { themes } from '../data/resume'

const THEME_KEYS = Object.keys(themes)

// Theme picker. Pointing at or focusing a theme previews it on the whole window; leaving puts the chosen one back.
export default function ThemeSheet({ current, onPreview, onPick, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <button type="button" className="tm-scrim" aria-label="Close theme list" onClick={onClose} />
      <div className="tm-sheet" role="radiogroup" aria-label="Theme" onMouseLeave={() => onPreview(null)}>
        <div className="tm-sheet-title">theme · {THEME_KEYS.length}</div>
        <div className="tm-sheet-grid">
          {THEME_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={key === current}
              className="tm-swatch"
              onMouseEnter={() => onPreview(key)}
              onFocus={() => onPreview(key)}
              onBlur={() => onPreview(null)}
              onClick={() => onPick(key)}
            >
              <span className="tm-swatch-chip">
                <i style={{ background: themes[key].bg }} />
                <i style={{ background: themes[key].prompt }} />
                <i style={{ background: themes[key].accent }} />
              </span>
              <span className="tm-swatch-name">{themes[key].name}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
