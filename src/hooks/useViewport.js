import { useEffect } from 'react'

// A soft keyboard covers this much of the screen at least.
const KEYBOARD_RATIO = 0.75

// Keeps the window inside the part of the screen that is actually visible.
// 100dvh does not shrink when a phone's soft keyboard opens, so the prompt would sit under the keyboard.
// Sets --app-h on the root to the visual viewport height, and data-keyboard while a keyboard is up.
export default function useViewport() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return undefined
    const root = document.documentElement
    const sync = () => {
      root.style.setProperty('--app-h', `${Math.round(viewport.height)}px`)
      root.toggleAttribute('data-keyboard', viewport.height < window.innerHeight * KEYBOARD_RATIO)
      // iOS scrolls the page to reveal the focused field; the window is already resized, so undo it.
      if (window.scrollY !== 0) window.scrollTo(0, 0)
    }
    sync()
    viewport.addEventListener('resize', sync)
    viewport.addEventListener('scroll', sync)
    return () => {
      viewport.removeEventListener('resize', sync)
      viewport.removeEventListener('scroll', sync)
      root.style.removeProperty('--app-h')
      root.removeAttribute('data-keyboard')
    }
  }, [])
}
