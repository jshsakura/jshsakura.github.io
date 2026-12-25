import test from 'node:test'
import assert from 'node:assert/strict'
import { TOYS, TOY_COMMANDS, toyNameOf } from './index.js'
import { lifeStep } from './life.js'
import { timeText } from './clock.js'
import { fit, center } from './grid.js'

// A small seeded generator, so every run draws the same screens.
const seeded = (seed) => {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}
const START = Date.UTC(2026, 0, 1, 12, 0, 0)

for (const [name, toy] of Object.entries(TOYS)) {
  for (const cols of [28, 76]) {
    test(`${name} draws ${toy.rows} lines of ${cols} characters through 150 steps`, () => {
      const rand = seeded(7)
      let state = toy.create({ cols, rows: toy.rows, rand, now: START })
      for (let tick = 0; tick <= 150; tick++) {
        const lines = toy.draw(state)
        assert.equal(lines.length, toy.rows, `line count at step ${tick}`)
        assert.equal(lines.findIndex((line) => line.length !== cols), -1, `line width at step ${tick}`)
        state = toy.step(state, { rand, now: START + tick * toy.tickMs })
      }
    })
  }
  test(`${name} has a description in both languages and a tick`, () => {
    assert.ok(toy.about.ko && toy.about.en)
    assert.ok(toy.tickMs > 0)
  })
}

test('toys that end do end, and say so', () => {
  for (const name of ['bonsai', 'install', 'reboot']) {
    const toy = TOYS[name]
    const rand = seeded(3)
    let state = toy.create({ cols: 60, rows: toy.rows, rand, now: START })
    let steps = 0
    while (!toy.isDone(state) && steps < 400) {
      state = toy.step(state, { rand, now: START })
      steps += 1
    }
    assert.ok(toy.isDone(state), `${name} finished`)
    assert.equal(toy.step(state, { rand, now: START }), state, `${name} stays put once finished`)
  }
})

test('a step never changes the state it was given', () => {
  for (const [name, toy] of Object.entries(TOYS)) {
    const rand = seeded(11)
    const state = toy.create({ cols: 40, rows: toy.rows, rand, now: START })
    const before = toy.draw(state).join('\n')
    toy.step(state, { rand, now: START + 5000 })
    assert.equal(toy.draw(state).join('\n') === before, true, name)
  }
})

test('life keeps a blinker blinking', () => {
  const board = (rows) => rows.map((row) => [...row].map((cell) => cell === '#'))
  const show = (alive) => alive.map((row) => row.map((cell) => (cell ? '#' : '.')).join('')).join('/')
  const upright = board(['.....', '..#..', '..#..', '..#..', '.....'])
  assert.equal(show(lifeStep(upright)), '...../...../.###./...../.....')
  assert.equal(show(lifeStep(lifeStep(upright))), show(upright))
})

test('the fire is hottest at the bottom and climbs', () => {
  const toy = TOYS.fire
  const rand = seeded(5)
  let state = toy.create({ cols: 30, rows: toy.rows, rand, now: START })
  assert.equal(toy.draw(state)[toy.rows - 2].trim(), '')
  for (let tick = 0; tick < 30; tick++) state = toy.step(state, { rand, now: START })
  const lines = toy.draw(state)
  assert.equal(lines[toy.rows - 1], '@'.repeat(30))
  assert.notEqual(lines[toy.rows - 3].trim(), '')
})

test('the clock shows the time it is given', () => {
  const date = new Date(2026, 4, 3, 7, 8, 9)
  assert.equal(timeText(date), '07:08:09')
  const lines = TOYS.clock.draw({ cols: 40, rows: 9, now: date.getTime() })
  assert.ok(lines[7].includes(date.toDateString()))
})

test('toy names and their aliases resolve', () => {
  assert.equal(toyNameOf('pipes'), 'pipes')
  assert.equal(toyNameOf('fish'), 'aquarium')
  assert.equal(toyNameOf('npm'), 'install')
  assert.equal(toyNameOf('toString'), null)
  assert.equal(toyNameOf('whoami'), null)
  assert.ok(TOY_COMMANDS.every((command) => toyNameOf(command)))
})

test('fit and center keep the width', () => {
  assert.equal(fit('abc', 5), 'abc  ')
  assert.equal(fit('abcdefg', 5), 'abcde')
  assert.equal(center('ab', 6), '  ab  ')
  assert.equal(center('abcdefgh', 4).length, 4)
})
