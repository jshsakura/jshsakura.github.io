// Tab state for the terminal window. Every tab is its own shell session and shows up as one agent in the sidebar.
export const MAX_TABS = 6
export const DEFAULT_TITLE = 'bash'
export const DEFAULT_KIND = 'bash'
// Commands that pretend to be an agent CLI. The tab's kind follows them.
export const AGENT_KINDS = ['claude', 'opencode', 'gemini', 'sheepcat']
// Workspaces in the sidebar. Each one is a part of the resume and the command that prints it.
export const SPACES = [
  { name: 'about', cmd: 'whoami' },
  { name: 'skills', cmd: 'skills' },
  { name: 'career', cmd: 'career' },
  { name: 'projects', cmd: 'projects' },
  { name: 'contact', cmd: 'contact' },
]

const TITLE_MAX = 14
// Housekeeping commands say nothing about what the tab is showing, so they leave the title alone.
const UNTITLED_COMMANDS = ['tab', 'clear', 'cls', 'resume', 'cv', 'print', 'pdf']
// How long a tab looks busy after a command. Scripted sequences take as long as their script.
const WORK_MS_DEFAULT = 900
const WORK_MS = { claude: 7000, opencode: 7000, gemini: 7000, exit: 4200, hack: 4000, matrix: 4000, sheepcat: 9000, ssh: 2200, wget: 2200, curl: 2200, nmap: 1800, traceroute: 1300 }

const firstWord = (command) => String(command ?? '').trim().split(/\s+/)[0].toLowerCase()
const newTab = (id, boot = null) => ({ id, title: DEFAULT_TITLE, kind: DEFAULT_KIND, state: 'idle', boot })

export function createTabs() {
  return { tabs: [newTab(1)], activeId: 1, nextId: 2 }
}

// The tab label follows the last command, like a real terminal title. null means "keep the current title".
export function titleOf(command) {
  const word = firstWord(command)
  if (!word || UNTITLED_COMMANDS.includes(word)) return null
  return word.slice(0, TITLE_MAX)
}

// Other names for the same agent.
const KIND_ALIASES = { meow: 'sheepcat', nyan: 'sheepcat' }
// Lookups ignore inherited names: a visitor may type "constructor" as a command.
const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined)
const kindWord = (command) => own(KIND_ALIASES, firstWord(command)) ?? firstWord(command)

export const kindOf = (command) => (AGENT_KINDS.includes(kindWord(command)) ? kindWord(command) : DEFAULT_KIND)
export const workMsOf = (command) => own(WORK_MS, kindWord(command)) ?? WORK_MS_DEFAULT

const patchTab = (tabs, id, patch) => tabs.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab))

// Moving to a tab marks its finished work as seen: done becomes idle.
function activate(state, id) {
  const target = state.tabs.find((tab) => tab.id === id)
  if (!target) return state
  if (state.activeId === id && target.state !== 'done') return state
  const tabs = target.state === 'done' ? patchTab(state.tabs, id, { state: 'idle' }) : state.tabs
  return { ...state, tabs, activeId: id }
}

function closeTab(state, id) {
  if (state.tabs.length <= 1) return state
  const index = state.tabs.findIndex((tab) => tab.id === id)
  if (index === -1) return state
  const tabs = state.tabs.filter((tab) => tab.id !== id)
  const rest = { ...state, tabs }
  return state.activeId === id ? activate({ ...rest, activeId: null }, tabs[Math.min(index, tabs.length - 1)].id) : rest
}

function stepTab(state, delta) {
  const index = state.tabs.findIndex((tab) => tab.id === state.activeId)
  const count = state.tabs.length
  return activate(state, state.tabs[(index + delta + count) % count].id)
}

// A command finished. The tab you are looking at goes quiet; one in the background waits as done.
function settle(state, id) {
  const tab = state.tabs.find((each) => each.id === id)
  if (!tab || tab.state !== 'working') return state
  return { ...state, tabs: patchTab(state.tabs, id, { state: state.activeId === id ? 'idle' : 'done' }) }
}

export function tabsReducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (state.tabs.length >= MAX_TABS) return state
      const id = state.nextId
      // A background tab starts its work without taking you away from the current one.
      const activeId = action.isBackground ? state.activeId : id
      return { tabs: [...state.tabs, newTab(id, action.boot ?? null)], activeId, nextId: id + 1 }
    }
    case 'close':
      return closeTab(state, action.id ?? state.activeId)
    case 'select':
      return activate(state, action.id)
    case 'step':
      return state.tabs.length > 1 ? stepTab(state, action.delta) : state
    case 'rename': {
      const current = state.tabs.find((tab) => tab.id === action.id)
      if (!current || current.title === action.title) return state
      return { ...state, tabs: patchTab(state.tabs, action.id, { title: action.title }) }
    }
    case 'status': {
      const current = state.tabs.find((tab) => tab.id === action.id)
      if (!current) return state
      const kind = action.kind ?? current.kind
      if (current.state === action.state && current.kind === kind) return state
      return { ...state, tabs: patchTab(state.tabs, action.id, { state: action.state, kind }) }
    }
    case 'settle':
      return settle(state, action.id)
    case 'reset':
      return createTabs()
    default:
      return state
  }
}

// The tab already showing a workspace, if any.
export const tabOfSpace = (tabs, space) => tabs.find((tab) => tab.title === space.cmd) ?? null
