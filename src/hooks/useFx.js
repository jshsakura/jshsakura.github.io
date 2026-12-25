import { useCallback, useEffect, useRef, useState } from 'react'
import { isSnowSeason } from '../data/secrets'
import { SKY_MODES, isSeoulNight, loadWeather, skyFor } from '../data/weather'

// Under three changes a second, so the colour swaps never strobe.
const DISCO_STEP_MS = 450
const DISCO_MS = 6300
const SHAKE_MS = 600
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Window-level effects behind the hidden commands: disco (theme cycling), shake, the sky and the walking cat.
// run(name, arg) returns what happened, so the command can report it (snow: whether it is now falling,
// weather: { mode, sky, weather }, or null for a mode it does not know).
export default function useFx({ themeNames, setPreviewName, onKonami }) {
  const [isDisco, setDisco] = useState(false)
  const [isShaking, setShaking] = useState(false)
  const [skyMode, setSkyMode] = useState('auto')
  const [weather, setWeather] = useState(null)
  const [catRun, setCatRun] = useState(0)
  const sky = skyFor(skyMode, weather, { isSnowSeason: isSnowSeason(), isNight: isSeoulNight() })
  // The commands answer at once, so they read the latest values from here.
  const latest = useRef({ skyMode, weather, sky })
  useEffect(() => { latest.current = { skyMode, weather, sky } }, [skyMode, weather, sky])

  useEffect(() => {
    let isGone = false
    loadWeather().then((found) => { if (!isGone) setWeather(found) })
    return () => { isGone = true }
  }, [])

  useEffect(() => {
    if (!isDisco) return undefined
    let index = 0
    const swap = setInterval(() => {
      index += 1
      setPreviewName(themeNames[index % themeNames.length])
    }, DISCO_STEP_MS)
    const stop = setTimeout(() => setDisco(false), DISCO_MS)
    return () => {
      clearInterval(swap)
      clearTimeout(stop)
      setPreviewName(null)
    }
  }, [isDisco, themeNames, setPreviewName])

  useEffect(() => {
    if (!isShaking) return undefined
    const timer = setTimeout(() => setShaking(false), SHAKE_MS)
    return () => clearTimeout(timer)
  }, [isShaking])

  useEffect(() => {
    let progress = 0
    const onDown = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      progress = key === KONAMI[progress] ? progress + 1 : Number(key === KONAMI[0])
      if (progress < KONAMI.length) return
      progress = 0
      onKonami()
    }
    window.addEventListener('keydown', onDown)
    return () => window.removeEventListener('keydown', onDown)
  }, [onKonami])

  const run = useCallback((name, arg) => {
    if (name === 'disco') {
      if (!prefersStill()) setDisco(true)
      return true
    }
    if (name === 'shake') {
      setShaking(true)
      return true
    }
    if (name === 'snow') {
      const isStarting = latest.current.sky !== 'snow'
      setSkyMode(isStarting ? 'snow' : 'off')
      return isStarting
    }
    if (name === 'weather') {
      const mode = arg || latest.current.skyMode
      if (!SKY_MODES.includes(mode)) return null
      setSkyMode(mode)
      const found = latest.current.weather
      return { mode, weather: found, sky: skyFor(mode, found, { isSnowSeason: isSnowSeason(), isNight: isSeoulNight() }) }
    }
    if (name === 'cat') {
      setCatRun((count) => count + 1)
      return true
    }
    return false
  }, [])

  const endCat = useCallback(() => setCatRun(0), [])

  return { isShaking, sky, catRun, run, endCat }
}
