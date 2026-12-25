import test from 'node:test'
import assert from 'node:assert/strict'
import { createTabs, tabsReducer, titleOf, kindOf, workMsOf, tabOfSpace, SPACES, MAX_TABS, DEFAULT_TITLE } from './tabs.js'

const run = (actions, start = createTabs()) => actions.reduce(tabsReducer, start)

test('starts with one active tab', () => {
  const state = createTabs()
  assert.equal(state.tabs.length, 1)
  assert.equal(state.activeId, state.tabs[0].id)
})

test('adding a tab selects it and keeps the old state untouched', () => {
  const before = createTabs()
  const after = tabsReducer(before, { type: 'add' })
  assert.equal(after.tabs.length, 2)
  assert.equal(after.activeId, after.tabs[1].id)
  assert.equal(before.tabs.length, 1)
})

test('stops adding at the tab limit', () => {
  const state = run(Array.from({ length: MAX_TABS + 3 }, () => ({ type: 'add' })))
  assert.equal(state.tabs.length, MAX_TABS)
})

test('closing the active tab moves to its neighbour', () => {
  const state = run([{ type: 'add' }, { type: 'add' }, { type: 'select', id: 2 }, { type: 'close' }])
  assert.equal(state.tabs.length, 2)
  assert.equal(state.activeId, 3)
})

test('closing the last tab on the right falls back to the left one', () => {
  const state = run([{ type: 'add' }, { type: 'close', id: 2 }])
  assert.equal(state.activeId, 1)
})

test('closing a background tab keeps the active one', () => {
  const state = run([{ type: 'add' }, { type: 'close', id: 1 }])
  assert.equal(state.activeId, 2)
  assert.equal(state.tabs.length, 1)
})

test('never closes the only tab', () => {
  const before = createTabs()
  assert.equal(tabsReducer(before, { type: 'close' }), before)
})

test('ids are not reused after a close', () => {
  const state = run([{ type: 'add' }, { type: 'close', id: 2 }, { type: 'add' }])
  assert.equal(state.tabs[1].id, 3)
})

test('step wraps around in both directions', () => {
  const three = run([{ type: 'add' }, { type: 'add' }])
  assert.equal(tabsReducer(three, { type: 'step', delta: 1 }).activeId, 1)
  assert.equal(run([{ type: 'select', id: 1 }, { type: 'step', delta: -1 }], three).activeId, 3)
})

test('selecting an unknown tab changes nothing', () => {
  const before = createTabs()
  assert.equal(tabsReducer(before, { type: 'select', id: 99 }), before)
})

test('rename updates one title and skips equal titles', () => {
  const before = run([{ type: 'add' }])
  const after = tabsReducer(before, { type: 'rename', id: 2, title: 'skills' })
  assert.equal(after.tabs[1].title, 'skills')
  assert.equal(after.tabs[0].title, DEFAULT_TITLE)
  assert.equal(tabsReducer(after, { type: 'rename', id: 2, title: 'skills' }), after)
})

test('reset returns to a single fresh tab', () => {
  const state = run([{ type: 'add' }, { type: 'add' }, { type: 'reset' }])
  assert.equal(state.tabs.length, 1)
  assert.equal(state.activeId, 1)
})

test('titleOf takes the command name and trims long ones', () => {
  assert.equal(titleOf('  theme dracula '), 'theme')
  assert.equal(titleOf('Skills'), 'skills')
  assert.equal(titleOf('a'.repeat(40)).length, 14)
})

test('titleOf keeps the title for empty and housekeeping commands', () => {
  assert.equal(titleOf(''), null)
  assert.equal(titleOf('tab new'), null)
  assert.equal(titleOf('clear'), null)
})

const stateOf = (state, id) => state.tabs.find((tab) => tab.id === id).state

test('a new tab can carry a command to run when it opens', () => {
  const state = run([{ type: 'add', boot: 'skills' }])
  assert.equal(state.tabs[1].boot, 'skills')
  assert.equal(state.tabs[0].boot, null)
})

test('status sets the state and the agent kind', () => {
  const state = run([{ type: 'status', id: 1, state: 'working', kind: 'claude' }])
  assert.equal(stateOf(state, 1), 'working')
  assert.equal(state.tabs[0].kind, 'claude')
  assert.equal(tabsReducer(state, { type: 'status', id: 1, state: 'working', kind: 'claude' }), state)
})

test('work settles to idle on the tab in view and to done in the background', () => {
  const busy = run([{ type: 'add' }, { type: 'status', id: 1, state: 'working' }, { type: 'status', id: 2, state: 'working' }])
  const settled = run([{ type: 'settle', id: 1 }, { type: 'settle', id: 2 }], busy)
  assert.equal(stateOf(settled, 1), 'done')
  assert.equal(stateOf(settled, 2), 'idle')
})

test('settle leaves a blocked tab blocked', () => {
  const state = run([{ type: 'status', id: 1, state: 'blocked' }, { type: 'settle', id: 1 }])
  assert.equal(stateOf(state, 1), 'blocked')
})

test('visiting a done tab marks it seen', () => {
  const state = run([{ type: 'add' }, { type: 'status', id: 1, state: 'working' }, { type: 'settle', id: 1 }, { type: 'select', id: 1 }])
  assert.equal(stateOf(state, 1), 'idle')
  assert.equal(state.activeId, 1)
})

test('closing onto a done tab marks it seen too', () => {
  const state = run([{ type: 'add' }, { type: 'status', id: 1, state: 'working' }, { type: 'settle', id: 1 }, { type: 'close', id: 2 }])
  assert.equal(stateOf(state, 1), 'idle')
})

test('kindOf names agent CLIs and falls back to the shell', () => {
  assert.equal(kindOf('claude'), 'claude')
  assert.equal(kindOf('Gemini hello'), 'gemini')
  assert.equal(kindOf('whoami'), 'bash')
})

test('scripted commands stay busy longer than plain ones', () => {
  assert.ok(workMsOf('claude') > workMsOf('whoami'))
  assert.ok(workMsOf('') > 0)
})

test('tabOfSpace finds the tab showing a workspace', () => {
  const state = run([{ type: 'add' }, { type: 'rename', id: 2, title: 'career' }])
  const career = SPACES.find((space) => space.cmd === 'career')
  assert.equal(tabOfSpace(state.tabs, career).id, 2)
  assert.equal(tabOfSpace(state.tabs, SPACES[0]), null)
})

test('a background tab opens without taking the focus', () => {
  const start = createTabs()
  const next = tabsReducer(start, { type: 'add', boot: 'skills', isBackground: true })
  assert.equal(next.tabs.length, 2)
  assert.equal(next.activeId, start.activeId)
  assert.equal(next.tabs[1].boot, 'skills')
})

test('the cat is an agent under every name it answers to', () => {
  assert.equal(kindOf('meow'), 'sheepcat')
  assert.equal(kindOf('sheepcat'), 'sheepcat')
  assert.equal(workMsOf('nyan'), workMsOf('sheepcat'))
})

test('a command named like a built-in property is an ordinary command', () => {
  assert.equal(kindOf('constructor'), 'bash')
  assert.equal(workMsOf('constructor'), workMsOf('whoami'))
  assert.equal(workMsOf('toString'), workMsOf('whoami'))
})
