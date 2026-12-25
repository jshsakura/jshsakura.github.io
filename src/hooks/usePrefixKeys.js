import { useEffect, useState } from 'react'

const PREFIX_TIMEOUT_MS = 1500

// herdr-style prefix keys: ctrl+b arms the prefix, and the next key within a moment is the command.
// Alt+T, Alt+W and Alt+1..9 work without the prefix. onKey(action, index) gets
// 'new' | 'close' | 'next' | 'prev' | 'sidebar' | 'keys' | 'cat' | 'jump' (with a zero-based index).
// ctrl+b m is not listed anywhere: it is one of the hidden features.
const PREFIX_ACTIONS = { c: 'new', x: 'close', n: 'next', p: 'prev', b: 'sidebar', m: 'cat', '?': 'keys', '/': 'keys' }
const ALT_ACTIONS = { KeyT: 'new', KeyW: 'close' }

export default function usePrefixKeys(onKey) {
  const [isArmed, setArmed] = useState(false)

  useEffect(() => {
    if (!isArmed) return undefined
    const timer = setTimeout(() => setArmed(false), PREFIX_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [isArmed])

  useEffect(() => {
    const swallow = (e) => { e.preventDefault(); e.stopPropagation() }
    const digitOf = (e) => /^Digit([1-9])$/.exec(e.code)?.[1]

    const onDown = (e) => {
      if (e.ctrlKey && !e.altKey && !e.metaKey && e.code === 'KeyB') {
        swallow(e)
        setArmed(true)
        return
      }
      if (isArmed) {
        if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return
        swallow(e)
        setArmed(false)
        const digit = digitOf(e)
        if (digit) onKey('jump', digit - 1)
        else if (PREFIX_ACTIONS[e.key.toLowerCase()]) onKey(PREFIX_ACTIONS[e.key.toLowerCase()])
        return
      }
      if (!e.altKey || e.ctrlKey || e.metaKey) return
      const digit = digitOf(e)
      if (digit) onKey('jump', digit - 1)
      else if (ALT_ACTIONS[e.code]) onKey(ALT_ACTIONS[e.code])
      else return
      swallow(e)
    }
    // Capture phase, so an armed key never reaches the prompt as typed text.
    window.addEventListener('keydown', onDown, true)
    return () => window.removeEventListener('keydown', onDown, true)
  }, [isArmed, onKey])

  return isArmed
}
