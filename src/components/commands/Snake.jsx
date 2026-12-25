import { useEffect, useRef, useState } from 'react'
import { createSnake, drawRows, step, turn } from '../../data/snake'
import { LIVE_EVENT, announceLive } from './live'
import { useLanguage } from '../../i18n/useLanguage'
import { uiStrings } from '../../i18n/strings'

const TICK_MS = 130
const KEY_DIRS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
const PAD = [{ dir: 'left', label: '←' }, { dir: 'up', label: '↑' }, { dir: 'down', label: '↓' }, { dir: 'right', label: '→' }]
// A swipe on the board steers too. Shorter drags are taps.
const SWIPE_MIN_PX = 18
const swipeDir = (dx, dy) => {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN_PX) return null
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left'
  return dy > 0 ? 'down' : 'up'
}
const end = (game) => (game.isOver ? game : { ...game, isOver: true })

export default function Snake({ theme }) {
  const play = uiStrings[useLanguage().lang].play
  const [game, setGame] = useState(() => createSnake())
  const rootRef = useRef(null)
  const swipeFrom = useRef(null)
  const isOver = game.isOver

  useEffect(() => {
    announceLive()
    const stop = () => setGame(end)
    window.addEventListener(LIVE_EVENT, stop)
    return () => window.removeEventListener(LIVE_EVENT, stop)
  }, [])

  useEffect(() => {
    if (isOver) return undefined
    // offsetParent is null while this tab is hidden: the game waits, and the keys go to the tab on screen.
    const isShown = () => rootRef.current?.offsetParent != null
    const timer = setInterval(() => { if (isShown()) setGame((current) => step(current)) }, TICK_MS)
    const onDown = (e) => {
      if (!isShown() || e.ctrlKey || e.altKey || e.metaKey) return
      const dir = KEY_DIRS[e.key]
      if (!dir && e.key !== 'Escape') return
      e.preventDefault()
        setGame((current) => (dir ? turn(current, dir) : end(current)))
    }
    // Capture phase, so the arrows steer the snake and do not walk the prompt's history.
    window.addEventListener('keydown', onDown, true)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', onDown, true)
    }
  }, [isOver])

  const restart = () => {
    announceLive()
    setGame(createSnake())
  }

  const steer = (dir) => {
    setGame((current) => turn(current, dir))
  }

  const startSwipe = (e) => { swipeFrom.current = { x: e.clientX, y: e.clientY } }
  const endSwipe = (e) => {
    const from = swipeFrom.current
    swipeFrom.current = null
    const dir = from && swipeDir(e.clientX - from.x, e.clientY - from.y)
    if (dir) setGame((current) => turn(current, dir))
  }

  return (
    <div ref={rootRef} className="fx-snake">
      <pre style={{ color: isOver ? theme.comment : theme.prompt }} onPointerDown={startSwipe} onPointerUp={endSwipe}>{drawRows(game).join('\n')}</pre>
      <div className="fx-snake-bar" style={{ color: theme.comment }}>
        <span style={{ color: isOver ? theme.error : theme.fg }}>{isOver ? `game over · score ${game.score}` : `score ${game.score}`}</span>
        {isOver
          ? <button type="button" className="tm-key" onClick={restart}>&gt; {play.again}</button>
          : PAD.map(({ dir, label }) => (
            <button key={dir} type="button" className="tm-key" aria-label={dir} onClick={() => steer(dir)}>{label}</button>
          ))}
      </div>
    </div>
  )
}
