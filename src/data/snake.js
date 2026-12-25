// Rules of the snake game, kept free of the DOM so they can be tested.
export const COLS = 22
export const ROWS = 11
export const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }

const isSame = (a, b) => a.x === b.x && a.y === b.y

// A free cell for the food, or null when the snake fills the board.
export function placeFood(body, rand = Math.random) {
  const free = []
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!body.some((part) => part.x === x && part.y === y)) free.push({ x, y })
    }
  }
  return free[Math.floor(rand() * free.length)] ?? null
}

export function createSnake(rand = Math.random) {
  const body = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }]
  return { body, dir: 'right', turnTo: 'right', food: placeFood(body, rand), score: 0, isOver: false }
}

// Queues a turn for the next step. A snake cannot reverse into itself.
export function turn(state, name) {
  const next = DIRS[name]
  if (!next || state.isOver) return state
  const current = DIRS[state.dir]
  if (current.x + next.x === 0 && current.y + next.y === 0) return state
  return { ...state, turnTo: name }
}

export function step(state, rand = Math.random) {
  if (state.isOver) return state
  const move = DIRS[state.turnTo]
  const head = { x: state.body[0].x + move.x, y: state.body[0].y + move.y }
  const hasEaten = Boolean(state.food) && isSame(head, state.food)
  const rest = hasEaten ? state.body : state.body.slice(0, -1)
  const isOutside = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS
  if (isOutside || rest.some((part) => isSame(part, head))) return { ...state, dir: state.turnTo, isOver: true }
  const body = [head, ...rest]
  const food = hasEaten ? placeFood(body, rand) : state.food
  return { ...state, body, dir: state.turnTo, food, score: state.score + (hasEaten ? 1 : 0), isOver: food === null }
}

// The board as lines of text inside a box.
export function drawRows(state) {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(' '))
  if (state.food) grid[state.food.y][state.food.x] = '*'
  state.body.forEach((part, index) => {
    if (grid[part.y]?.[part.x] !== undefined) grid[part.y][part.x] = index === 0 ? '@' : 'o'
  })
  const edge = '─'.repeat(COLS)
  return [`┌${edge}┐`, ...grid.map((row) => `│${row.join('')}│`), `└${edge}┘`]
}
