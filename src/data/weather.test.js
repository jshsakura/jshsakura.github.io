import test from 'node:test'
import assert from 'node:assert/strict'
import { SKY_KINDS, skyOf, skyFor, readWeather, isSeoulNight, loadWeather } from './weather.js'

const fakeStorage = () => {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}
const answer = (description, temp = '3') => ({ current_condition: [{ temp_C: temp, weatherDesc: [{ value: description }] }] })

test('skyOf reads the weather words', () => {
  assert.equal(skyOf('Light snow'), 'snow')
  assert.equal(skyOf('Patchy rain nearby'), 'rain')
  assert.equal(skyOf('Light drizzle'), 'rain')
  assert.equal(skyOf('Thundery outbreaks in nearby'), 'storm')
  assert.equal(skyOf('Mist'), 'fog')
  assert.equal(skyOf('Partly cloudy'), 'cloud')
  assert.equal(skyOf('Overcast'), 'cloud')
})

test('skyOf puts the stronger weather first', () => {
  assert.equal(skyOf('Moderate or heavy snow with thunder'), 'storm')
  assert.equal(skyOf('Light rain and snow'), 'snow')
})

test('a clear sky is the sun by day and stars by night', () => {
  assert.equal(skyOf('Sunny', false), 'clear')
  assert.equal(skyOf('Clear', true), 'stars')
  assert.equal(skyOf('', true), 'stars')
  assert.equal(skyOf(undefined), 'clear')
})

test('isSeoulNight uses Seoul time, nine hours ahead of UTC', () => {
  assert.equal(isSeoulNight(new Date(Date.UTC(2026, 0, 1, 3))), false)
  assert.equal(isSeoulNight(new Date(Date.UTC(2026, 0, 1, 10))), true)
  assert.equal(isSeoulNight(new Date(Date.UTC(2026, 0, 1, 20))), true)
  assert.equal(isSeoulNight(new Date(Date.UTC(2026, 0, 1, 21))), false)
})

test('readWeather takes the description and temperature, or null', () => {
  const weather = readWeather(answer('Light snow', '-2'))
  assert.equal(weather.description, 'Light snow')
  assert.equal(weather.tempC, -2)
  assert.equal(readWeather(answer('Sunny', 'warm')).tempC, null)
  assert.equal(readWeather({}), null)
  assert.equal(readWeather(null), null)
})

test('skyFor follows the mode before the weather', () => {
  const rain = { description: 'Heavy rain', tempC: 9 }
  assert.equal(skyFor('auto', rain), 'rain')
  assert.equal(skyFor('auto', null), null)
  assert.equal(skyFor('auto', rain, { isSnowSeason: true }), 'snow')
  assert.equal(skyFor('auto', { description: 'Clear', tempC: 1 }, { isNight: true }), 'stars')
  assert.equal(skyFor('off', rain, { isSnowSeason: true }), null)
  assert.equal(skyFor('fog', rain), 'fog')
  assert.equal(skyFor('lava', rain), null)
  assert.ok(SKY_KINDS.every((kind) => skyFor(kind, null) === kind))
})

test('loadWeather asks once and then answers from the cache', async () => {
  const storage = fakeStorage()
  let calls = 0
  const fetcher = async () => { calls += 1; return { ok: true, json: async () => answer('Mist') } }
  const first = await loadWeather({ storage, now: 1000, fetcher })
  const second = await loadWeather({ storage, now: 2000, fetcher })
  assert.equal(first.description, 'Mist')
  assert.equal(second.description, 'Mist')
  assert.equal(calls, 1)
  await loadWeather({ storage, now: 1000 + 31 * 60 * 1000, fetcher })
  assert.equal(calls, 2)
})

test('loadWeather gives null when the request fails', async () => {
  const storage = fakeStorage()
  assert.equal(await loadWeather({ storage, now: 1, fetcher: async () => { throw new Error('offline') } }), null)
  assert.equal(await loadWeather({ storage, now: 1, fetcher: async () => ({ ok: false }) }), null)
  assert.equal(await loadWeather({ storage, now: 1, fetcher: async () => ({ ok: true, json: async () => ({}) }) }), null)
})
