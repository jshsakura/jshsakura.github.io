import { useState } from 'react'
import { createGame, play } from '../../data/ttt'
import { useLanguage } from '../../i18n/useLanguage'
import { uiStrings } from '../../i18n/strings'

const VERDICTS = { X: 'you win', O: 'you lose', draw: 'a draw' }

export default function TicTacToe({ theme }) {
  const labels = uiStrings[useLanguage().lang].play
  const [game, setGame] = useState(createGame)

  // The click still reaches the terminal, which hands the focus back to the prompt.
  const press = (_event, action) => action()

  return (
    <div className="fx-ttt">
      <div className="fx-ttt-board" style={{ borderColor: theme.border }}>
        {game.board.map((mark, index) => (
          <button
            key={index}
            type="button"
            aria-label={`cell ${index + 1}${mark ? ` ${mark}` : ''}`}
            disabled={Boolean(mark) || Boolean(game.result)}
            style={{ borderColor: theme.border, color: mark === 'X' ? theme.prompt : theme.error }}
            onClick={(e) => press(e, () => setGame((current) => play(current, index)))}
          >
            {mark ?? ' '}
          </button>
        ))}
      </div>
      <div className="fx-screen-bar" style={{ color: theme.comment }}>
        <span style={{ color: game.result ? theme.fg : theme.comment }}>{game.result ? VERDICTS[game.result] : 'you are X'}</span>
        {game.result && <button type="button" className="tm-key" onClick={(e) => press(e, () => setGame(createGame()))}>&gt; {labels.again}</button>}
      </div>
    </div>
  )
}
