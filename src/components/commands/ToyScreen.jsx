import { useEffect, useRef, useState } from 'react'
import { TOYS } from '../../data/toys/index'
import { LIVE_EVENT, announceLive } from './live'
import { useLanguage } from '../../i18n/useLanguage'
import { uiStrings } from '../../i18n/strings'

const MIN_COLS = 28
const MAX_COLS = 76
// An endless toy stops by itself after a while, so a forgotten tab does not animate forever.
const MAX_RUN_MS = 120000
const PROBE = 'M'.repeat(20)
const env = () => ({ rand: Math.random, now: Date.now() })

// Runs one text screen: it measures how many characters fit, then steps and redraws the toy until it ends or is stopped.
export default function ToyScreen({ name, theme }) {
  const play = uiStrings[useLanguage().lang].play
  const toy = TOYS[name]
  const rootRef = useRef(null)
  const probeRef = useRef(null)
  const [run, setRun] = useState(null)
  const isRunning = Boolean(run) && !run.isOver

  const start = () => {
    const charWidth = probeRef.current.getBoundingClientRect().width / PROBE.length
    const cols = Math.min(MAX_COLS, Math.max(MIN_COLS, Math.floor(rootRef.current.clientWidth / charWidth) - 1))
    announceLive()
    setRun({ state: toy.create({ cols, rows: toy.rows, ...env() }), isOver: false })
  }

  useEffect(() => {
    start()
    const stop = () => setRun((current) => (current ? { ...current, isOver: true } : current))
    window.addEventListener(LIVE_EVENT, stop)
    return () => window.removeEventListener(LIVE_EVENT, stop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!isRunning) return undefined
    const stop = () => setRun((current) => ({ ...current, isOver: true }))
    // offsetParent is null while this tab is hidden: the toy waits there.
    const isShown = () => rootRef.current?.offsetParent != null
    const ticker = setInterval(() => {
      if (!isShown()) return
      setRun((current) => {
        if (current.isOver) return current
        const state = toy.step(current.state, env())
        return { state, isOver: Boolean(toy.isDone?.(state)) }
      })
    }, toy.tickMs)
    const limit = setTimeout(stop, MAX_RUN_MS)
    const onDown = (e) => {
      if (e.key !== 'Escape' || !isShown()) return
      e.preventDefault()
      stop()
    }
    window.addEventListener('keydown', onDown, true)
    return () => {
      clearInterval(ticker)
      clearTimeout(limit)
      window.removeEventListener('keydown', onDown, true)
    }
  }, [isRunning, toy])

  // The click still reaches the terminal, which hands the focus back to the prompt.
  const press = (_event, action) => action()

  return (
    <div ref={rootRef} className="fx-screen">
      <span ref={probeRef} className="fx-screen-probe" aria-hidden="true">{PROBE}</span>
      {run && <pre style={{ color: theme[toy.color] ?? theme.prompt }}>{toy.draw(run.state).join('\n')}</pre>}
      <div className="fx-screen-bar" style={{ color: theme.comment }}>
        <span>{isRunning ? `${name} · esc` : name}</span>
        {isRunning
          ? <button type="button" className="tm-key" onClick={(e) => press(e, () => setRun((current) => ({ ...current, isOver: true })))}>{play.stop}</button>
          : <button type="button" className="tm-key" onClick={(e) => press(e, start)}>&gt; {play.again}</button>}
      </div>
    </div>
  )
}
