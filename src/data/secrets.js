// Hidden features and the visitor's progress in finding them.
// A secret is found by running one of its commands (optionally with a word in the arguments), or by an event the app reports by id.
export const SECRETS = [
  { id: 'matrix', cmds: ['matrix'], hint: { ko: '빨간 약을 고르면 보입니다.', en: 'Take the red pill.' } },
  { id: 'hack', cmds: ['hack'], hint: { ko: '영화에 나오는 해커처럼 해 보세요.', en: 'Be the hacker from the movies.' } },
  { id: 'sl', cmds: ['sl'], hint: { ko: 'ls 를 잘못 치면 뭔가 지나갑니다.', en: 'Mistype ls and something passes by.' } },
  { id: 'cowsay', cmds: ['cowsay'], hint: { ko: '소가 대신 말해 줍니다.', en: 'Let a cow say it.' } },
  { id: 'coffee', cmds: ['make'], needs: 'coffee', hint: { ko: '커피 한 잔 타 달라고 해 보세요.', en: 'Ask it to make coffee.' } },
  { id: 'sudo', cmds: ['sudo'], hint: { ko: '관리자 권한으로 해 보세요.', en: 'Try it as the superuser.' } },
  { id: 'secret.txt', cmds: ['cat'], needs: 'secret', hint: { ko: 'ls 로 파일을 둘러보세요.', en: 'Look at the files with ls.' } },
  { id: 'agent', cmds: ['claude', 'opencode', 'gemini'], hint: { ko: 'AI 에이전트를 불러 보세요.', en: 'Call an AI agent.' } },
  { id: '42', cmds: ['42'], hint: { ko: '삶과 우주와 모든 것의 답입니다.', en: 'The answer to life, the universe and everything.' } },
  { id: 'flip', cmds: ['flip'], hint: { ko: '화나면 상을 엎으세요.', en: 'Angry? Turn the table over.' } },
  { id: 'vim', cmds: ['vim', 'vi'], hint: { ko: '한번 들어가면 못 나오는 편집기입니다.', en: 'The editor nobody can quit.' } },
  { id: 'exit', cmds: ['exit'], hint: { ko: '나가려고 해 보세요.', en: 'Try to leave.' } },
  { id: 'telnet', cmds: ['telnet'], needs: 'towel', hint: { ko: '수건 서버에 telnet 으로 접속해 보세요.', en: 'Telnet to the towel server.' } },
  { id: 'snake', cmds: ['snake'], hint: { ko: '먹을수록 길어집니다.', en: 'It grows as it eats.' } },
  { id: 'disco', cmds: ['disco', 'party'], hint: { ko: '불금입니다.', en: 'Friday night fever.' } },
  { id: 'konami', cmds: [], hint: { ko: '↑↑↓↓←→←→ 다음은 아실 겁니다.', en: '↑↑↓↓←→←→ and you know the rest.' } },
  { id: 'shake', cmds: ['shake', 'earthquake'], hint: { ko: '창을 흔들어 보세요.', en: 'Shake the window.' } },
  { id: 'snow', cmds: ['snow'], hint: { ko: '겨울에 내립니다.', en: 'It falls in winter.' } },
  { id: 'sheepcat', cmds: ['sheepcat', 'meow', 'nyan'], hint: { ko: '고양이를 불러 보세요.', en: 'Call the cat.' } },
  { id: 'herdr', cmds: ['herdr', 'herd'], hint: { ko: '에이전트를 한꺼번에 몰아 보세요.', en: 'Herd all the agents at once.' } },
]

const STORAGE_KEY = 'devterminal.secrets'
const KNOWN_IDS = SECRETS.map((secret) => secret.id)

// The id of the secret a command line reveals, or null.
export function secretOf(command) {
  const [word = '', ...rest] = String(command ?? '').trim().toLowerCase().split(/\s+/)
  const args = rest.join(' ')
  const hit = SECRETS.find((secret) => secret.cmds.includes(word) && (!secret.needs || args.includes(secret.needs)))
  return hit ? hit.id : null
}

// Storage can be missing or refuse (private mode); progress then lasts for the visit only.
const memory = { ids: [] }
function readStored(storage) {
  try {
    const ids = JSON.parse(storage?.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(ids) ? ids.filter((id) => KNOWN_IDS.includes(id)) : []
  } catch {
    return []
  }
}

export function foundSecrets(storage = globalThis.localStorage) {
  return [...new Set([...readStored(storage), ...memory.ids])]
}

// Marks a secret as found. Returns the new count when it is a first find, otherwise null.
export function recordSecret(id, storage = globalThis.localStorage) {
  if (!KNOWN_IDS.includes(id)) return null
  const found = foundSecrets(storage)
  if (found.includes(id)) return null
  const next = [...found, id]
  memory.ids = next
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Kept in memory for this visit.
  }
  return next.length
}

export function forgetSecrets(storage = globalThis.localStorage) {
  memory.ids = []
  try {
    storage?.removeItem(STORAGE_KEY)
  } catch {
    // Nothing was stored.
  }
}

const TEXT = {
  ko: {
    title: (count, total) => `숨은 기능 ${count}/${total}`,
    all: '전부 찾았습니다. 이제 이 터미널은 저보다 잘 아십니다.',
    unlocked: (count, total) => `★ 숨은 기능을 찾았습니다 (${count}/${total}). 'secrets' 를 치면 남은 힌트가 나옵니다.`,
  },
  en: {
    title: (count, total) => `Secrets ${count}/${total}`,
    all: 'You found them all. You know this terminal better than I do.',
    unlocked: (count, total) => `★ Secret found (${count}/${total}). Type 'secrets' for the remaining hints.`,
  },
}
const textOf = (lang) => TEXT[lang] ?? TEXT.en

export const unlockLine = (count, lang) => textOf(lang).unlocked(count, SECRETS.length)

// The `secrets` listing: found ones by name, the rest as a hint.
export function formatSecrets(found, lang) {
  const text = textOf(lang)
  const rows = SECRETS.map((secret) => (found.includes(secret.id)
    ? `  ✓ ${secret.id}`
    : `  · ???  ${secret.hint[lang] ?? secret.hint.en}`))
  const tail = found.length >= SECRETS.length ? ['', text.all] : []
  return [text.title(found.length, SECRETS.length), '', ...rows, ...tail].join('\n')
}

// Snow falls by itself around Christmas.
const DECEMBER = 11
export const isSnowSeason = (date = new Date()) => date.getMonth() === DECEMBER && date.getDate() >= 24 && date.getDate() <= 26
