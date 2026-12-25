// The sky behind the terminal follows the weather in Seoul, where this terminal lives.
export const SKY_KINDS = ['clear', 'stars', 'cloud', 'fog', 'rain', 'storm', 'snow']
export const SKY_MODES = ['auto', 'off', ...SKY_KINDS]

const WEATHER_URL = 'https://wttr.in/Seoul?format=j1'
const CACHE_KEY = 'devterminal.sky'
const CACHE_MS = 30 * 60 * 1000
const SEOUL_UTC_OFFSET_HOURS = 9
const NIGHT_FROM_HOUR = 19
const NIGHT_UNTIL_HOUR = 6

// First match wins, so "thundery snow showers" is a storm and "light rain and snow" is snow.
const SKY_WORDS = [
  ['storm', ['thunder']],
  ['snow', ['snow', 'sleet', 'blizzard', 'ice pellets']],
  ['rain', ['rain', 'drizzle', 'shower']],
  ['fog', ['mist', 'fog', 'haze']],
  ['cloud', ['overcast', 'cloud']],
]

export function isSeoulNight(date = new Date()) {
  const hour = (date.getUTCHours() + SEOUL_UTC_OFFSET_HOURS) % 24
  return hour >= NIGHT_FROM_HOUR || hour < NIGHT_UNTIL_HOUR
}

// The sky for a weather description such as "Light snow" or "Partly cloudy".
export function skyOf(description, isNight = false) {
  const text = String(description ?? '').toLowerCase()
  const hit = SKY_WORDS.find(([, words]) => words.some((word) => text.includes(word)))
  if (hit) return hit[0]
  return isNight ? 'stars' : 'clear'
}

// Picks what this page needs out of a wttr.in j1 answer. null when the answer has no current weather.
export function readWeather(data) {
  const current = data?.current_condition?.[0]
  const description = current?.weatherDesc?.[0]?.value
  if (!description) return null
  const tempC = Number(current.temp_C)
  return { description, tempC: Number.isFinite(tempC) ? tempC : null }
}

// What is drawn: a forced kind, nothing, or (on auto) the season's snow before the weather.
export function skyFor(mode, weather, { isSnowSeason = false, isNight = false } = {}) {
  if (mode === 'off') return null
  if (mode !== 'auto') return SKY_KINDS.includes(mode) ? mode : null
  if (isSnowSeason) return 'snow'
  return weather ? skyOf(weather.description, isNight) : null
}

function readCache(storage, now) {
  try {
    const cached = JSON.parse(storage?.getItem(CACHE_KEY) ?? 'null')
    return cached && now - cached.at < CACHE_MS && cached.weather?.description ? cached.weather : null
  } catch {
    return null
  }
}

// Current weather, at most one request per half hour. Resolves to null when it cannot be had:
// the sky is decoration, so a failure just leaves it empty.
export async function loadWeather({ storage = globalThis.localStorage, now = Date.now(), fetcher = globalThis.fetch } = {}) {
  const cached = readCache(storage, now)
  if (cached) return cached
  try {
    const response = await fetcher(WEATHER_URL)
    if (!response.ok) return null
    const weather = readWeather(await response.json())
    if (weather) {
      try {
        storage?.setItem(CACHE_KEY, JSON.stringify({ at: now, weather }))
      } catch {
        // Not cached; the next visit asks again.
      }
    }
    return weather
  } catch {
    return null
  }
}
