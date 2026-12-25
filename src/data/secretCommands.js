import { foundSecrets, formatSecrets } from './secrets.js'

const TEXT = {
  ko: {
    snowOn: "눈이 내립니다. 'snow' 를 다시 입력하면 그칩니다.",
    snowOff: '눈이 그쳤습니다.',
    herd: (count) => `에이전트 ${count}개를 풀어 놓았습니다. 왼쪽 agents 목록을 보세요.`,
    herdNone: '구역마다 이미 에이전트가 있거나 탭이 가득 찼습니다.',
    snake: '방향키로 움직이고 esc 로 그만둡니다.',
  },
  en: {
    snowOn: "Let it snow. Type 'snow' again to stop it.",
    snowOff: 'The snow has stopped.',
    herd: (count) => `Released ${count} agents. Watch the agents list on the left.`,
    herdNone: 'Every space already has an agent, or the tabs are full.',
    snake: 'Arrow keys to steer, esc to quit.',
  },
}

// Commands behind the hidden features. Returns true when it handled the command.
// onEffect(name) asks the window for an effect and returns what happened (snow: on or off, herd: how many tabs opened).
export function runSecretCommand(cmd, { lang, addOutput, onEffect }) {
  const text = TEXT[lang] ?? TEXT.en
  switch (cmd) {
    case 'secrets':
      addOutput('system', formatSecrets(foundSecrets(), lang))
      return true
    case 'snake':
      addOutput('system', text.snake)
      addOutput('output', { type: 'snake' })
      return true
    case 'disco':
    case 'party':
      onEffect?.('disco')
      addOutput('system', '♪ \\(^o^)/ ♪ /(^o^)\\ ♪ \\(^o^)/ ♪')
      return true
    case 'shake':
    case 'earthquake':
      onEffect?.('shake')
      addOutput('system', '~~~ M 7.2 ~~~')
      return true
    case 'snow':
      addOutput('system', onEffect?.('snow') ? text.snowOn : text.snowOff)
      return true
    case 'sheepcat':
    case 'meow':
    case 'nyan':
      onEffect?.('cat')
      addOutput('system', 'meow.')
      return true
    case 'herdr':
    case 'herd': {
      const count = onEffect?.('herd') ?? 0
      addOutput('system', count > 0 ? text.herd(count) : text.herdNone)
      return true
    }
    default:
      return false
  }
}

export const SECRET_COMMANDS = ['secrets', 'snake', 'disco', 'party', 'shake', 'earthquake', 'snow', 'sheepcat', 'meow', 'nyan', 'herdr', 'herd']
