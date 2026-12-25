// Only one live screen (a toy or a game) runs at a time. A new one announces itself with this event and the others stop.
export const LIVE_EVENT = 'devterminal:live'
export const announceLive = () => window.dispatchEvent(new Event(LIVE_EVENT))
