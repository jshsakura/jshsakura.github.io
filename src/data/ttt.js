// Tic-tac-toe against the terminal. You are X and move first.
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const CENTER = 4
// The terminal sometimes misses a block, so it can be beaten.
const BLOCK_CHANCE = 0.85

export const createGame = () => ({ board: Array(9).fill(null), result: null })

// 'X', 'O', 'draw', or null while the game is on.
export function winnerOf(board) {
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c])
  if (line) return board[line[0]]
  return board.every(Boolean) ? 'draw' : null
}

// The cell that completes a line for this mark, or -1.
function finishingMove(board, mark) {
  for (const line of LINES) {
    const marks = line.map((index) => board[index])
    if (marks.filter((each) => each === mark).length === 2 && marks.includes(null)) return line[marks.indexOf(null)]
  }
  return -1
}

export function replyMove(board, rand = Math.random) {
  const win = finishingMove(board, 'O')
  if (win >= 0) return win
  const block = finishingMove(board, 'X')
  if (block >= 0 && rand() < BLOCK_CHANCE) return block
  if (board[CENTER] === null) return CENTER
  const free = board.flatMap((mark, index) => (mark === null ? [index] : []))
  return free[Math.floor(rand() * free.length)]
}

const place = (board, index, mark) => board.map((each, at) => (at === index ? mark : each))

// Your move, then the terminal's answer.
export function play(game, index, rand = Math.random) {
  if (game.result || game.board[index] !== null) return game
  const mine = place(game.board, index, 'X')
  const result = winnerOf(mine)
  if (result) return { board: mine, result }
  const both = place(mine, replyMove(mine, rand), 'O')
  return { board: both, result: winnerOf(both) }
}
