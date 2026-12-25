import { useCallback, useEffect, useRef, useState } from 'react'
import { isSnowSeason } from '../data/secrets'

// Under three changes a second, so the colour swaps never strobe.
const DISCO_STEP_MS = 450
const DISCO_MS = 6300
const SHAKE_MS = 600
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Window-level effects behind the hidden commands: disco (theme cycling), shake, snow and the walking cat.
// run(name) returns what happened, so the command can report it (snow: whether it is now falling).
export default function useFx({ themeNames, setPreviewName, onKonami }) {
  const [isDisco, setDisco] = useState(false)
  const [isShaking, setShaking] = useState(false)
  const [isSnowing, setSnowing] = useState(isSnowSeason)
  const [catRun, setCatRun] = useState(0)
  const isSnowingRef = useRef(isSnowing)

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

  const run = useCallback((name) => {
    if (name === 'disco') {
      if (!prefersStill()) setDisco(true)
      return true
    }
    if (name === 'shake') {
      setShaking(true)
      return true
    }
    if (name === 'snow') {
      isSnowingRef.current = !isSnowingRef.current
      setSnowing(isSnowingRef.current)
      return isSnowingRef.current
    }
    if (name === 'cat') {
      setCatRun((count) => count + 1)
      return true
    }
    return false
  }, [])

  const endCat = useCallback(() => setCatRun(0), [])

  return { isShaking, isSnowing, catRun, run, endCat }
}
