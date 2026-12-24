const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export function TerminalIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <path d="M7.5 9.5l3 2.5-3 2.5M12.5 14.5h4" />
    </svg>
  )
}

export function SidebarIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
    </svg>
  )
}

export function GlobeIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a13.5 13.5 0 010 18M12 3a13.5 13.5 0 000 18" />
    </svg>
  )
}

export function PaletteIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3a9 9 0 100 18c1.4 0 2-.9 2-1.9 0-1.6-1.1-1.9-1.1-3 0-.9.7-1.6 1.7-1.6H17a4 4 0 004-4c0-4.1-4-7.5-9-7.5z" />
      <circle cx="7.8" cy="11.5" r="0.6" />
      <circle cx="10.8" cy="7.6" r="0.6" />
      <circle cx="15.4" cy="8.2" r="0.6" />
    </svg>
  )
}
