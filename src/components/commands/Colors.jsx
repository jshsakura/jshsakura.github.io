// The colours of the current theme, as a terminal colour test would print them.
const KEYS = ['fg', 'prompt', 'accent', 'success', 'error', 'comment', 'border', 'cursorColor', 'bg', 'headerBg']

export default function Colors({ theme }) {
  return (
    <div className="fx-colors">
      {KEYS.filter((key) => theme[key]).map((key) => (
        <div key={key}>
          <span className="fx-colors-chip" style={{ background: theme[key], borderColor: theme.border }} />
          <span style={{ color: theme.fg }}>{key.padEnd(12)}</span>
          <span style={{ color: theme.comment }}>{theme[key]}</span>
        </div>
      ))}
    </div>
  )
}
