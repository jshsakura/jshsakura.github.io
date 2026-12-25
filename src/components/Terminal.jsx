import { useState, useCallback, useEffect, useRef, lazy, Suspense } from 'react'
import TerminalOutput from './TerminalOutput'
import TerminalInput from './TerminalInput'
import useTerminal from '../hooks/useTerminal'
import { themes } from '../data/resume'
import { titleOf, kindOf, workMsOf } from '../data/tabs'
import { isSnowSeason } from '../data/secrets'
import { isCoarsePointer } from '../utils/pointer'
import { useLanguage } from '../i18n/useLanguage'
import { uiStrings } from '../i18n/strings'

const RickrollPopup = lazy(() => import('./RickrollPopup'))

const BOOT_DELAY_MS = 300
const LOGIN_STAMP_LENGTH = 24

// One shell session. Every tab mounts its own, so output and history stay per tab.
// It reports what it is doing (working, blocked, settled) so the sidebar can draw it as an agent.
export default function Terminal({ tabId, boot, isActive, isFirst, theme, themeName, setThemeName, onReady, onTitle, onStatus, onSettle, onTabAction, onEffect }) {
  const [focusTrigger, setFocusTrigger] = useState(0)
  const settleTimer = useRef(null)
  const wasBlocked = useRef(false)
  const { lang } = useLanguage()

  const {
    outputs,
    executeCommand,
    navigateHistory,
    getAutocomplete,
    addOutput,
    showRickroll,
    setShowRickroll,
  } = useTerminal({ theme: themeName, setThemeName, themes, onTabAction, onEffect })

  const handleCommand = useCallback((cmd) => {
    executeCommand(cmd)
    const title = titleOf(cmd)
    if (title) onTitle(tabId, title)
    if (cmd.trim()) {
      onStatus(tabId, 'working', kindOf(cmd))
      clearTimeout(settleTimer.current)
      settleTimer.current = setTimeout(() => onSettle(tabId), workMsOf(cmd))
    }
    if (!isCoarsePointer()) setFocusTrigger(prev => prev + 1)
  }, [executeCommand, onTitle, onStatus, onSettle, tabId])

  useEffect(() => () => clearTimeout(settleTimer.current), [])

  // The rickroll popup is this terminal's "needs you" moment: the agent is blocked until it is dismissed.
  useEffect(() => {
    if (showRickroll) onStatus(tabId, 'blocked')
    else if (wasBlocked.current) onStatus(tabId, 'idle')
    wasBlocked.current = showRickroll
  }, [showRickroll, onStatus, tabId])

  // A tab opened from a workspace runs that workspace's command; a plain one greets like a login shell.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (boot) return handleCommand(boot)
      if (isFirst) addOutput('output', { type: 'neofetch', themeName })
      else addOutput('system', `Last login: ${new Date().toString().slice(0, LOGIN_STAMP_LENGTH)} on ttys00${tabId}`)
      addOutput('system', uiStrings[lang].boot.helpHint)
      if (isFirst && isSnowSeason()) addOutput('system', "Merry Christmas! Type 'snow' to stop the snow.")
    }, BOOT_DELAY_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Lets the window chrome (quick keys, language tile) run a command in this session.
  useEffect(() => {
    onReady(tabId, handleCommand)
    return () => onReady(tabId, null)
  }, [tabId, handleCommand, onReady])

  const handleTerminalClick = useCallback(() => {
    if (!isCoarsePointer()) setFocusTrigger(prev => prev + 1)
  }, [])

  const handleCloseRickroll = useCallback(() => {
    setShowRickroll(false)
  }, [setShowRickroll])

  return (
    <div className="flex flex-col h-full max-h-full overflow-x-hidden relative" onClick={handleTerminalClick}>
      <div className="scanline-overlay" />
      <TerminalOutput outputs={outputs} theme={theme} onCommand={handleCommand}>
        <TerminalInput
          onExecute={handleCommand}
          onNavigateHistory={navigateHistory}
          onAutocomplete={getAutocomplete}
          theme={theme}
          isActive={isActive}
          isFocusRequested={focusTrigger}
        />
      </TerminalOutput>

      {showRickroll && (
        <Suspense fallback={null}>
          <RickrollPopup onClose={handleCloseRickroll} />
        </Suspense>
      )}
    </div>
  )
}
