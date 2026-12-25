import { TOYS } from './toys/index.js'
import { own } from './toys/grid.js'

// Small text toys: one command in, a few lines out.
const MAX_DICE = 20
const MAX_SIDES = 1000
const GUESS_MAX = 100
const HANDS = ['rock', 'paper', 'scissors']
const HAND_ALIASES = { r: 'rock', p: 'paper', s: 'scissors', 바위: 'rock', 주먹: 'rock', 보: 'paper', 보자기: 'paper', 가위: 'scissors' }

const HAND_KO = { rock: '바위', paper: '보', scissors: '가위' }

const TEXT = {
  ko: {
    diceBad: `주사위는 2d6 처럼 적습니다. ${MAX_DICE}개, ${MAX_SIDES}면까지 됩니다.`,
    coin: ['앞면입니다.', '뒷면입니다.'],
    ball: ['확실합니다.', '그럴 것 같습니다.', '지금은 말하기 어렵습니다.', '다시 물어보세요.', '기대는 안 하는 게 좋습니다.', '아닙니다.', '일단 커밋부터 하고 생각합니다.', '금요일 배포는 피합니다.'],
    rpsUsage: '사용법: rps <rock|paper|scissors>',
    rps: { win: '이겼습니다.', lose: '졌습니다.', draw: '비겼습니다.' },
    rpsLine: (mine, theirs, verdict) => `나: ${HAND_KO[mine]}  터미널: ${HAND_KO[theirs]}  ${verdict}`,
    guessStart: `1 부터 ${GUESS_MAX} 사이에서 수를 하나 골랐습니다. 'guess 50' 처럼 맞혀 보세요.`,
    guessBad: `1 부터 ${GUESS_MAX} 사이의 수를 적어 주세요.`,
    guessHigh: '더 큽니다.',
    guessLow: '더 작습니다.',
    guessHit: (tries) => `${tries}번 만에 맞혔습니다. 'guess' 를 치면 새로 시작합니다.`,
    toysTitle: '장난감 (esc 를 누르면 멈춥니다)',
    gamesTitle: '게임',
    games: ['snake        뱀 게임', 'ttt          틱택토', 'dice [2d6]   주사위', 'coin         동전 던지기', '8ball [q]    마법의 8번 공', 'rps <hand>   가위바위보', 'guess [n]    숫자 맞히기'],
    moreTitle: '그 밖에',
    more: ['tree         폴더 구조', 'colors       지금 테마 색', 'weather      서울 날씨와 배경', 'secrets      숨은 기능 찾기'],
  },
  en: {
    diceBad: `Write dice like 2d6. At most ${MAX_DICE} dice of ${MAX_SIDES} sides.`,
    coin: ['Heads.', 'Tails.'],
    ball: ['It is certain.', 'Most likely.', 'Hard to say right now.', 'Ask again.', 'Better not count on it.', 'No.', 'Commit first, think later.', 'Never deploy on a Friday.'],
    rpsUsage: 'Usage: rps <rock|paper|scissors>',
    rps: { win: 'You win.', lose: 'You lose.', draw: 'A draw.' },
    rpsLine: (mine, theirs, verdict) => `you: ${mine}  terminal: ${theirs}  ${verdict}`,
    guessStart: `I picked a number from 1 to ${GUESS_MAX}. Try 'guess 50'.`,
    guessBad: `Give a number from 1 to ${GUESS_MAX}.`,
    guessHigh: 'Higher.',
    guessLow: 'Lower.',
    guessHit: (tries) => `Correct, in ${tries} tries. Type 'guess' to play again.`,
    toysTitle: 'Screen toys (esc stops them)',
    gamesTitle: 'Games',
    games: ['snake        the snake game', 'ttt          tic-tac-toe', 'dice [2d6]   roll dice', 'coin         flip a coin', '8ball [q]    the magic ball', 'rps <hand>   rock paper scissors', 'guess [n]    guess the number'],
    moreTitle: 'Also',
    more: ['tree         the folders', 'colors       colours of this theme', 'weather      weather in Seoul and the sky', 'secrets      hidden features'],
  },
}

const TREE = [
  '~/devterminal',
  '├── about/',
  '│   └── whoami',
  '├── skills/',
  '├── career/',
  '├── projects/',
  '├── contact/',
  '├── .bashrc',
  '├── .profile',
  '└── secret.txt',
  '',
  '5 directories, 4 files',
].join('\n')

const roll = (rand, sides) => 1 + Math.floor(rand() * sides)
const out = (text) => ({ type: 'system', text })
const fail = (text) => ({ type: 'error', text })

// "2d6", "d20" or nothing (one six-sided die). null when it is not dice.
export function parseDice(args) {
  const text = String(args ?? '').trim().toLowerCase()
  if (!text) return { count: 1, sides: 6 }
  const match = /^(\d*)d(\d+)$/.exec(text)
  if (!match) return null
  const count = match[1] ? Number(match[1]) : 1
  const sides = Number(match[2])
  return count >= 1 && count <= MAX_DICE && sides >= 2 && sides <= MAX_SIDES ? { count, sides } : null
}

// 'win', 'lose' or 'draw' for the first hand against the second.
export function rpsVerdict(mine, theirs) {
  if (mine === theirs) return 'draw'
  return (HANDS.indexOf(mine) - HANDS.indexOf(theirs) + 3) % 3 === 1 ? 'win' : 'lose'
}

// The number game remembers its number between commands. One game at a time is plenty.
let guessGame = null
export const forgetGuess = () => { guessGame = null }

function guess(args, text, rand) {
  const tried = String(args ?? '').trim()
  if (!tried || !guessGame) {
    guessGame = { target: roll(rand, GUESS_MAX), tries: 0 }
    if (!tried) return out(text.guessStart)
  }
  const value = Number(tried)
  if (!Number.isInteger(value) || value < 1 || value > GUESS_MAX) return fail(text.guessBad)
  guessGame = { ...guessGame, tries: guessGame.tries + 1 }
  if (value < guessGame.target) return out(text.guessHigh)
  if (value > guessGame.target) return out(text.guessLow)
  const { tries } = guessGame
  guessGame = null
  return out(text.guessHit(tries))
}

function toysList(text, lang) {
  const toys = Object.entries(TOYS).map(([name, toy]) => `  ${name.padEnd(12)} ${toy.about[lang] ?? toy.about.en}`)
  const indent = (lines) => lines.map((line) => `  ${line}`)
  return [text.toysTitle, ...toys, '', text.gamesTitle, ...indent(text.games), '', text.moreTitle, ...indent(text.more)].join('\n')
}

export const TEXT_TOY_COMMANDS = ['toys', 'fun', 'dice', 'roll', 'coin', '8ball', 'rps', 'guess', 'tree']

// { type: 'system' | 'error', text } for a text toy, or null when the command is not one.
export function runTextToy(command, args, { lang, rand = Math.random } = {}) {
  const text = TEXT[lang] ?? TEXT.en
  switch (command) {
    case 'toys':
    case 'fun':
      return out(toysList(text, lang))
    case 'dice':
    case 'roll': {
      const dice = parseDice(args)
      if (!dice) return fail(text.diceBad)
      const rolls = Array.from({ length: dice.count }, () => roll(rand, dice.sides))
      const total = rolls.reduce((sum, each) => sum + each, 0)
      return out(dice.count === 1 ? `d${dice.sides} → ${total}` : `${dice.count}d${dice.sides} → ${rolls.join(' + ')} = ${total}`)
    }
    case 'coin':
      return out(text.coin[rand() < 0.5 ? 0 : 1])
    case '8ball':
      return out(text.ball[Math.floor(rand() * text.ball.length)])
    case 'rps': {
      const word = String(args ?? '').trim().toLowerCase()
      const mine = HANDS.includes(word) ? word : own(HAND_ALIASES, word)
      if (!mine) return fail(text.rpsUsage)
      const theirs = HANDS[Math.floor(rand() * HANDS.length)]
      return out(text.rpsLine(mine, theirs, text.rps[rpsVerdict(mine, theirs)]))
    }
    case 'guess':
      return guess(args, text, rand)
    case 'tree':
      return out(TREE)
    default:
      return null
  }
}
