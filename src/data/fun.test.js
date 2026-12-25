import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, play, replyMove, winnerOf } from './ttt.js'
import { parseDice, rpsVerdict, runTextToy, forgetGuess, TEXT_TOY_COMMANDS } from './textToys.js'
import { runToyCommand, FUN_COMMANDS } from './toyCommands.js'

const always = (value) => () => value
const board = (text) => [...text].map((mark) => (mark === '.' ? null : mark))

test('winnerOf finds a line, a draw, or nothing yet', () => {
  assert.equal(winnerOf(board('XXX.O.O..')), 'X')
  assert.equal(winnerOf(board('O..XO.X.O')), 'O')
  assert.equal(winnerOf(board('XOXXOOOXX')), 'draw')
  assert.equal(winnerOf(board('X........')), null)
})

test('the terminal wins when it can, then blocks, then takes the centre', () => {
  assert.equal(replyMove(board('XX.OO....'), always(0)), 5)
  assert.equal(replyMove(board('XX..O....'), always(0)), 2)
  assert.equal(replyMove(board('X........'), always(0)), 4)
})

test('the terminal sometimes misses a block', () => {
  assert.notEqual(replyMove(board('XX..O....'), always(0.99)), 2)
})

test('play places both marks and stops at a result', () => {
  const first = play(createGame(), 0, always(0))
  assert.equal(first.board[0], 'X')
  assert.equal(first.board.filter((mark) => mark === 'O').length, 1)
  assert.equal(play(first, 0, always(0)), first)
  const won = play({ board: board('XX..O.O..'), result: null }, 2, always(0))
  assert.equal(won.result, 'X')
  assert.equal(won.board.filter((mark) => mark === 'O').length, 2)
  assert.equal(play(won, 8, always(0)), won)
})

test('parseDice reads NdM and refuses nonsense', () => {
  assert.equal(parseDice('').sides, 6)
  assert.equal(parseDice('2d6').count, 2)
  assert.equal(parseDice('D20').sides, 20)
  assert.equal(parseDice('0d6'), null)
  assert.equal(parseDice('99d6'), null)
  assert.equal(parseDice('2d1'), null)
  assert.equal(parseDice('six'), null)
})

test('dice rolls add up', () => {
  assert.equal(runTextToy('dice', '3d6', { lang: 'en', rand: always(0.5) }).text, '3d6 → 4 + 4 + 4 = 12')
  assert.equal(runTextToy('roll', 'd20', { lang: 'en', rand: always(0) }).text, 'd20 → 1')
  assert.equal(runTextToy('dice', 'lots', { lang: 'en' }).type, 'error')
})

test('rock paper scissors is judged the usual way', () => {
  assert.equal(rpsVerdict('rock', 'scissors'), 'win')
  assert.equal(rpsVerdict('rock', 'paper'), 'lose')
  assert.equal(rpsVerdict('paper', 'paper'), 'draw')
  assert.ok(runTextToy('rps', '가위', { lang: 'ko', rand: always(0.5) }).text.includes('이겼습니다'))
  assert.ok(runTextToy('rps', 'rock', { lang: 'ko', rand: always(0.5) }).text.includes('나: 바위  터미널: 보'))
  assert.equal(runTextToy('rps', 'lizard', { lang: 'en' }).type, 'error')
})

test('the number game answers higher, lower and correct', () => {
  forgetGuess()
  const options = { lang: 'en', rand: always(0.41) }
  assert.ok(runTextToy('guess', '', options).text.includes('1 to 100'))
  assert.equal(runTextToy('guess', '10', options).text, 'Higher.')
  assert.equal(runTextToy('guess', '90', options).text, 'Lower.')
  assert.equal(runTextToy('guess', 'many', options).type, 'error')
  assert.ok(runTextToy('guess', '42', options).text.includes('in 3 tries'))
})

test('a guess with no game running starts one and counts it', () => {
  forgetGuess()
  assert.ok(runTextToy('guess', '42', { lang: 'en', rand: always(0.41) }).text.includes('in 1 tries'))
})

test('every text toy answers in both languages', () => {
  forgetGuess()
  for (const command of TEXT_TOY_COMMANDS) {
    for (const lang of ['ko', 'en']) {
      const result = runTextToy(command, command === 'rps' ? 'rock' : '', { lang, rand: always(0.3) })
      assert.ok(result && result.text.length > 0, `${command} ${lang}`)
    }
  }
  assert.equal(runTextToy('whoami', '', { lang: 'en' }), null)
  assert.ok(runTextToy('toys', '', { lang: 'en' }).text.includes('donut'))
})

test('runToyCommand routes screens, boards and text, and ignores the rest', () => {
  const seen = []
  const addOutput = (type, content) => seen.push({ type, name: content?.name ?? content?.type ?? 'text' })
  assert.equal(runToyCommand('fish', { args: '', lang: 'en', addOutput }), true)
  assert.equal(runToyCommand('ttt', { args: '', lang: 'en', addOutput }), true)
  assert.equal(runToyCommand('coin', { args: '', lang: 'en', addOutput }), true)
  assert.equal(runToyCommand('whoami', { args: '', lang: 'en', addOutput }), false)
  assert.equal(runToyCommand('constructor', { args: '', lang: 'en', addOutput }), false)
  assert.equal(runTextToy('rps', 'tostring', { lang: 'en' }).type, 'error')
  assert.equal(seen.map((each) => `${each.type}:${each.name}`).join(' '), 'output:aquarium output:ttt system:text')
  assert.equal(new Set(FUN_COMMANDS).size, FUN_COMMANDS.length)
})
