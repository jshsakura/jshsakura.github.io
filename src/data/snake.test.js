import test from 'node:test'
import assert from 'node:assert/strict'
import { COLS, ROWS, createSnake, placeFood, turn, step, drawRows } from './snake.js'

const first = () => 0
const at = (x, y) => ({ x, y })
const game = (patch) => ({ ...createSnake(first), ...patch })

test('a new game starts moving right with food off the snake', () => {
  const state = createSnake(first)
  assert.equal(state.dir, 'right')
  assert.equal(state.body.length, 3)
  assert.ok(!state.body.some((part) => part.x === state.food.x && part.y === state.food.y))
})

test('step moves the head one cell and keeps the length', () => {
  const next = step(game({ food: at(0, 0) }), first)
  assert.equal(next.body[0].x, 6)
  assert.equal(next.body[0].y, 5)
  assert.equal(next.body.length, 3)
  assert.equal(next.isOver, false)
})

test('eating grows the snake, scores and places new food', () => {
  const next = step(game({ food: at(6, 5) }), first)
  assert.equal(next.body.length, 4)
  assert.equal(next.score, 1)
  assert.ok(next.food.x !== 6 || next.food.y !== 5)
})

test('turn queues a new direction and refuses a reversal', () => {
  const state = createSnake(first)
  assert.equal(turn(state, 'up').turnTo, 'up')
  assert.equal(turn(state, 'left'), state)
  assert.equal(turn(state, 'sideways'), state)
  assert.equal(step(turn(state, 'up'), first).body[0].y, 4)
})

test('hitting a wall ends the game', () => {
  const state = game({ body: [at(COLS - 1, 0), at(COLS - 2, 0)], food: at(0, 5) })
  assert.equal(step(state, first).isOver, true)
  assert.equal(step(step(state, first), first).isOver, true)
})

test('running into itself ends the game', () => {
  const body = [at(5, 5), at(5, 6), at(4, 6), at(4, 5), at(4, 4)]
  const state = game({ body, dir: 'up', turnTo: 'left', food: at(0, 0) })
  assert.equal(step(state, first).isOver, true)
})

test('placeFood returns null when the board is full', () => {
  const body = []
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) body.push(at(x, y))
  assert.equal(placeFood(body, first), null)
})

test('drawRows draws a framed board with head, body and food', () => {
  const rows = drawRows(game({ food: at(0, 0) }))
  assert.equal(rows.length, ROWS + 2)
  assert.ok(rows.every((row) => row.length === COLS + 2))
  assert.equal(rows[1][1], '*')
  assert.equal(rows[6][6], '@')
  assert.equal(rows[6][5], 'o')
})
