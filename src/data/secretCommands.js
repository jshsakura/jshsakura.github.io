import { foundSecrets, formatSecrets } from './secrets.js'
import { SKY_MODES, skyOf } from './weather.js'

const SKY_KO = { clear: '맑음', stars: '맑은 밤', cloud: '흐림', fog: '안개', rain: '비', storm: '뇌우', snow: '눈' }
const skyKo = (name) => SKY_KO[name] ?? name

const TEXT = {
  ko: {
    snowOn: "눈이 옵니다. 'snow' 를 한 번 더 치면 그칩니다.",
    snowOff: '눈이 그쳤습니다.',
    herd: (count) => `에이전트 ${count}개를 풀었습니다. 왼쪽 agents 목록에 떴습니다.`,
    herdNone: '에이전트가 이미 다 나와 있거나 탭이 꽉 찼습니다.',
    snake: '방향키로 움직이고 esc 로 끝냅니다.',
    weatherNow: (weather) => `서울 날씨: ${skyKo(skyOf(weather.description)) ?? weather.description}${weather.tempC === null ? '' : `, ${weather.tempC}°C`}`,
    weatherNone: '서울 날씨를 가져오지 못했습니다.',
    sky: (sky, mode) => `배경: ${sky ? skyKo(sky) : '없음'} (${mode === 'auto' ? '날씨 따라' : mode === 'off' ? '끔' : '직접 고름'})`,
    weatherUsage: `사용법: weather [${SKY_MODES.join('|')}]`,
    weatherBad: (arg) => `'${arg}' 같은 하늘은 없습니다.`,
  },
  en: {
    snowOn: "Let it snow. Type 'snow' again to stop it.",
    snowOff: 'The snow has stopped.',
    herd: (count) => `Released ${count} agents. Watch the agents list on the left.`,
    herdNone: 'Every space already has an agent, or the tabs are full.',
    snake: 'Arrow keys to steer, esc to quit.',
    weatherNow: (weather) => `Seoul: ${weather.description}${weather.tempC === null ? '' : `, ${weather.tempC}°C`}`,
    weatherNone: 'Could not get the weather in Seoul.',
    sky: (sky, mode) => `Sky: ${sky ?? 'none'} (${mode})`,
    weatherUsage: `Usage: weather [${SKY_MODES.join('|')}]`,
    weatherBad: (arg) => `'${arg}' is not a sky I know.`,
  },
}

// Commands behind the hidden features. Returns true when it handled the command.
// onEffect(name) asks the window for an effect and returns what happened (snow: on or off, herd: how many tabs opened).
export function runSecretCommand(cmd, { args = '', lang, addOutput, onEffect }) {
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
    case 'weather': {
      const wanted = args.trim().toLowerCase()
      const result = onEffect?.('weather', wanted)
      if (!result) {
        addOutput('error', [text.weatherBad(wanted), text.weatherUsage].join('\n'))
        return true
      }
      addOutput('system', [result.weather ? text.weatherNow(result.weather) : text.weatherNone, text.sky(result.sky, result.mode), text.weatherUsage].join('\n'))
      return true
    }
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

export const SECRET_COMMANDS = ['secrets', 'weather', 'snake', 'disco', 'party', 'shake', 'earthquake', 'snow', 'sheepcat', 'meow', 'nyan', 'herdr', 'herd']
