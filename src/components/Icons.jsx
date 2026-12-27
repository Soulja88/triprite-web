const base = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const SearchIcon = (p) => <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
export const CardIcon = (p) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></svg>
export const BagIcon = (p) => <svg {...base} {...p}><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></svg>
export const MenuIcon = (p) => <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
export const CloseIcon = (p) => <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const PlaneIcon = (p) => <svg {...base} {...p}><path d="M10.5 13.5L3 11l1.5-1.5 9-1L17 4.5c.8-.8 2-.8 2.5 0s.4 1.7-.5 2.5l-4 3.5-1 9L12.5 21 10 14.5z" /></svg>
export const Cloud = ({ style }) => (
  <svg className="cloud" viewBox="0 0 120 60" aria-hidden="true" style={style}>
    <circle cx="32" cy="38" r="18" /><circle cx="58" cy="28" r="24" /><circle cx="86" cy="38" r="18" /><rect x="32" y="38" width="54" height="18" />
  </svg>
)
