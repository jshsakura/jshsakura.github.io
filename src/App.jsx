import { useState, useReducer, useRef, useCallback, useEffect, useMemo, lazy, Suspense } from 'react'
import Terminal from './components/Terminal'
import WindowStrip from './components/WindowStrip'
import KeyBar from './components/KeyBar'
import { Sidebar, PaneTabs, HintLine } from './components/tui'
import { TerminalIcon } from './components/icons'
import usePrefixKeys from './hooks/usePrefixKeys'
import useFx from './hooks/useFx'
import useViewport from './hooks/useViewport'
import { Sky, WalkingCat } from './components/fx'
import { recordSecret } from './data/secrets'
import { themes } from './data/resume'
import { createTabs, tabsReducer, tabOfSpace, MAX_TABS, SPACES } from './data/tabs'

const ResumeSheet = lazy(() => import('./components/ResumeSheet'))

const TAB_STEP = { next: 1, prev: -1 }
const WIDE_SCREEN_PX = 640
const TALL_SCREEN_PX = 480
const THEME_NAMES = Object.keys(themes)

// Catppuccin, like the terminal this window is modelled on: Mocha on a dark device, Latte on a light one.
const initialThemeName = () => (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'latte' : 'mocha')
// The sidebar sits beside the pane on wide screens and folds away on a phone.
const isWideScreen = () => window.innerWidth >= WIDE_SCREEN_PX
// A phone held sideways is wide but short, so it also starts with the sidebar folded.
const hasRoomForSide = () => isWideScreen() && window.innerHeight >= TALL_SCREEN_PX

// Chrome colours for the window frame, taken from the terminal theme.
const chromeVarsOf = (theme) => ({
  '--tm-chrome': theme.headerBg,
  '--tm-tab-on': theme.bg,
  '--tm-tab-ink': theme.fg,
  '--tm-tab-accent': theme.prompt,
})

// Keeps the browser's own bars (address bar, overscroll) in the frame colour.
function useBrowserChrome(color) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
    document.body.style.background = color
  }, [color])
}

function EndedView({ style, onOpen }) {
  return (
    <div className="tm-ended" style={style}>
      <div>Session ended.</div>
      <button type="button" className="tm-pill" onClick={onOpen}>&gt;_ restart</button>
    </div>
  )
}

function DockBar({ onRestore }) {
  return (
    <div className="tm-dock">
      <button type="button" className="tm-pill" onClick={onRestore}>
        <TerminalIcon width="15" height="15" />
        devterminal
      </button>
    </div>
  )
}

function App() {
  const [themeName, setThemeName] = useState(initialThemeName)
  const [previewName, setPreviewName] = useState(null)
  const [isSheetOpen, setSheetOpen] = useState(false)
  const [isResumeOpen, setResumeOpen] = useState(false)
  const [isSideOn, setSideOn] = useState(hasRoomForSide)
  const [windowState, setWindowState] = useState('normal')
  const [{ tabs, activeId }, dispatch] = useReducer(tabsReducer, undefined, createTabs)
  const runners = useRef(new Map())

  const theme = themes[previewName] || themes[themeName] || themes.default
  const chromeVars = useMemo(() => chromeVarsOf(theme), [theme])
  useBrowserChrome(theme.headerBg)
  useViewport()

  const tabCount = tabs.length
  const canAdd = tabCount < MAX_TABS
  const firstTabId = tabs[0].id

  const handleReady = useCallback((id, run) => {
    if (run) runners.current.set(id, run)
    else runners.current.delete(id)
  }, [])

  const runInActive = useCallback((cmd) => {
    runners.current.get(activeId)?.(cmd)
  }, [activeId])

  const handleTitle = useCallback((id, title) => dispatch({ type: 'rename', id, title }), [])
  const handleStatus = useCallback((id, state, kind) => dispatch({ type: 'status', id, state, kind }), [])
  const handleSettle = useCallback((id) => dispatch({ type: 'settle', id }), [])
  const handleAdd = useCallback(() => dispatch({ type: 'add' }), [])
  const handleToggleSide = useCallback(() => setSideOn((isOn) => !isOn), [])

  // On a phone the sidebar covers the pane, so picking something folds it away again.
  const handleSelect = useCallback((id) => {
    dispatch({ type: 'select', id })
    if (!isWideScreen()) setSideOn(false)
  }, [])

  // Closing the only tab ends the session, like closing the last tab of a real terminal.
  const handleClose = useCallback((id) => {
    if (tabCount <= 1) setWindowState('closed')
    else dispatch({ type: 'close', id })
  }, [tabCount])

  // A workspace goes to the tab already showing it, or opens a tab that runs its command.
  const handleSpace = useCallback((space) => {
    const shown = tabOfSpace(tabs, space)
    if (shown) dispatch({ type: 'select', id: shown.id })
    else if (canAdd) dispatch({ type: 'add', boot: space.cmd })
    else runInActive(space.cmd)
    if (!isWideScreen()) setSideOn(false)
  }, [tabs, canAdd, runInActive])

  // The Konami code counts as a find of its own, then throws the same party as `disco`.
  const handleKonami = useCallback(() => {
    recordSecret('konami')
    runInActive('disco')
  }, [runInActive])

  const fx = useFx({ themeNames: THEME_NAMES, setPreviewName, onKonami: handleKonami })
  const runFx = fx.run

  // `herdr` opens a background tab for every workspace that has none, so the agents list fills up at once.
  const handleEffect = useCallback((name, arg) => {
    if (name === 'resume') {
      setResumeOpen(true)
      return true
    }
    if (name !== 'herd') return runFx(name, arg)
    const missing = SPACES.filter((space) => !tabOfSpace(tabs, space)).slice(0, MAX_TABS - tabCount)
    missing.forEach((space) => dispatch({ type: 'add', boot: space.cmd, isBackground: true }))
    return missing.length
  }, [runFx, tabs, tabCount])

  // One entry point for tab actions, whether they come from the `tab` command, the keys or the hint line.
  const handleAction = useCallback((action, index) => {
    if (action === 'new') dispatch({ type: 'add' })
    else if (action === 'close') handleClose()
    else if (TAB_STEP[action]) dispatch({ type: 'step', delta: TAB_STEP[action] })
    else if (action === 'jump' && tabs[index]) dispatch({ type: 'select', id: tabs[index].id })
    else if (action === 'sidebar') handleToggleSide()
    else if (action === 'keys') runInActive('tab')
    else if (action === 'cat') runInActive('meow')
  }, [handleClose, handleToggleSide, runInActive, tabs])

  const isArmed = usePrefixKeys(handleAction)

  const handleRestart = useCallback(() => {
    dispatch({ type: 'reset' })
    setWindowState('normal')
  }, [])

  const handleToggleSheet = useCallback(() => {
    setPreviewName(null)
    setSheetOpen((isOpen) => !isOpen)
  }, [])

  const handleThemePick = useCallback((name) => {
    setThemeName(name)
    setPreviewName(null)
    setSheetOpen(false)
  }, [])

  const handleResumeClose = useCallback(() => setResumeOpen(false), [])

  if (windowState === 'closed') {
    return <EndedView style={chromeVars} onOpen={handleRestart} />
  }

  const isMaximized = windowState === 'maximized'
  const isMinimized = windowState === 'minimized'

  return (
    <div className="tm-app" style={chromeVars}>
      <div className={`tm-board${isMaximized ? ' is-max' : ''}${isMinimized ? ' is-min' : ''}${fx.isShaking ? ' is-shaking' : ''}`}>
        <WindowStrip
          isMaximized={isMaximized}
          isSideOn={isSideOn}
          themeName={themeName}
          isSheetOpen={isSheetOpen}
          onWindow={setWindowState}
          onCommand={runInActive}
          onToggleSide={handleToggleSide}
          onToggleSheet={handleToggleSheet}
          onThemePreview={setPreviewName}
          onThemePick={handleThemePick}
        />
        <div className="tm-card">
          <div className={`tui${isSideOn ? '' : ' is-side-off'}`}>
            <Sidebar tabs={tabs} activeId={activeId} canAdd={canAdd} onSelect={handleSelect} onSpace={handleSpace} onAdd={handleAdd} />
            <div className="tui-main">
              <PaneTabs tabs={tabs} activeId={activeId} canAdd={canAdd} onSelect={handleSelect} onClose={handleClose} onAdd={handleAdd} />
              <div className="tui-panes">
                {tabs.map((tab) => (
                  <div key={tab.id} className="tm-pane" role="tabpanel" hidden={tab.id !== activeId}>
                    <Terminal
                      tabId={tab.id}
                      boot={tab.boot}
                      isActive={tab.id === activeId && !isSheetOpen && !isResumeOpen}
                      isFirst={tab.id === firstTabId}
                      theme={theme}
                      themeName={themeName}
                      setThemeName={setThemeName}
                      onReady={handleReady}
                      onTitle={handleTitle}
                      onStatus={handleStatus}
                      onSettle={handleSettle}
                      onTabAction={handleAction}
                      onEffect={handleEffect}
                    />
                  </div>
                ))}
              </div>
            </div>
            <HintLine tabs={tabs} isArmed={isArmed} onAction={handleAction} />
          </div>
          {fx.sky && <Sky kind={fx.sky} />}
          {fx.catRun > 0 && <WalkingCat key={fx.catRun} onDone={fx.endCat} />}
        </div>
        <KeyBar onCommand={runInActive} isSideOn={isSideOn} />
      </div>

      {isResumeOpen && (
        <Suspense fallback={null}>
          <ResumeSheet onClose={handleResumeClose} />
        </Suspense>
      )}

      {isMinimized && <DockBar onRestore={() => setWindowState('normal')} />}

      {!isMaximized && (
        <div className="tm-footer">© 2025 Husband of Rebekah · Perfectionists with deadlines!</div>
      )}
    </div>
  )
}

export default App
