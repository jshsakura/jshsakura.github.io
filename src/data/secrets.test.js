import test from 'node:test'
import assert from 'node:assert/strict'
import { SECRETS, secretOf, recordSecret, foundSecrets, forgetSecrets, formatSecrets, unlockLine, isSnowSeason } from './secrets.js'

const fakeStorage = () => {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) }
}
const brokenStorage = { getItem() { throw new Error('denied') }, setItem() { throw new Error('denied') }, removeItem() { throw new Error('denied') } }

test('secretOf matches a command by its first word', () => {
  assert.equal(secretOf('matrix'), 'matrix')
  assert.equal(secretOf('  PARTY now'), 'disco')
  assert.equal(secretOf('whoami'), null)
  assert.equal(secretOf(''), null)
})

test('secretOf needs the right argument where one is required', () => {
  assert.equal(secretOf('make coffee'), 'coffee')
  assert.equal(secretOf('make money'), null)
  assert.equal(secretOf('cat secret.txt'), 'secret.txt')
  assert.equal(secretOf('cat .bashrc'), null)
})

test('every secret has an id, hints in both languages and unique commands', () => {
  const ids = SECRETS.map((secret) => secret.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(SECRETS.every((secret) => secret.hint.ko && secret.hint.en))
  const plain = SECRETS.filter((secret) => !secret.needs).flatMap((secret) => secret.cmds)
  assert.equal(new Set(plain).size, plain.length)
})

test('recordSecret counts a first find once and remembers it', () => {
  const storage = fakeStorage()
  forgetSecrets(storage)
  assert.equal(recordSecret('matrix', storage), 1)
  assert.equal(recordSecret('matrix', storage), null)
  assert.equal(recordSecret('snake', storage), 2)
  assert.equal(recordSecret('nope', storage), null)
  assert.equal(recordSecret(null, storage), null)
  assert.equal(foundSecrets(storage).length, 2)
  forgetSecrets(storage)
  assert.equal(foundSecrets(storage).length, 0)
})

test('progress survives a storage that refuses', () => {
  forgetSecrets(brokenStorage)
  assert.equal(recordSecret('flip', brokenStorage), 1)
  assert.equal(foundSecrets(brokenStorage).length, 1)
  forgetSecrets(brokenStorage)
})

test('stored junk is ignored', () => {
  const storage = fakeStorage()
  forgetSecrets(storage)
  storage.setItem('devterminal.secrets', '{"not":"a list"}')
  assert.equal(foundSecrets(storage).length, 0)
  storage.setItem('devterminal.secrets', '["matrix","made-up"]')
  assert.equal(foundSecrets(storage).length, 1)
})

test('formatSecrets names found secrets and hints at the rest', () => {
  const text = formatSecrets(['matrix'], 'en')
  assert.ok(text.startsWith(`Secrets 1/${SECRETS.length}`))
  assert.ok(text.includes('✓ matrix'))
  assert.ok(!text.includes('✓ snake'))
  assert.ok(text.includes('It grows as it eats.'))
  assert.ok(formatSecrets(SECRETS.map((secret) => secret.id), 'ko').includes('전부 찾았습니다'))
  assert.ok(unlockLine(3, 'ko').includes(`3/${SECRETS.length}`))
})

test('snow season is the days around Christmas', () => {
  assert.equal(isSnowSeason(new Date(2026, 11, 25)), true)
  assert.equal(isSnowSeason(new Date(2026, 11, 23)), false)
  assert.equal(isSnowSeason(new Date(2026, 5, 25)), false)
})
