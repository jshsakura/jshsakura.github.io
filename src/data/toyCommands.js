import { TOY_COMMANDS, toyNameOf } from './toys/index.js'
import { TEXT_TOY_COMMANDS, runTextToy } from './textToys.js'
import { own } from './toys/grid.js'

const BOARD_COMMANDS = { ttt: 'ttt', tictactoe: 'ttt', colors: 'colors', palette: 'colors' }

export const FUN_COMMANDS = [...TOY_COMMANDS, ...TEXT_TOY_COMMANDS, ...Object.keys(BOARD_COMMANDS)]

// Runs a toy, a board or a text toy. Returns true when the command was one of them.
export function runToyCommand(command, { args, lang, addOutput }) {
  const toy = toyNameOf(command)
  if (toy) {
    addOutput('output', { type: 'toy', name: toy })
    return true
  }
  const board = own(BOARD_COMMANDS, command)
  if (board) {
    addOutput('output', { type: board })
    return true
  }
  const result = runTextToy(command, args, { lang })
  if (!result) return false
  addOutput(result.type, result.text)
  return true
}
