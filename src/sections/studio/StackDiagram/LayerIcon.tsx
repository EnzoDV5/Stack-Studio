import type { ReactNode } from 'react'

/**
 * One line icon per stack layer (24px grid, 1.6 stroke, currentColor), drawn in the same hand
 * as the diagram's wires. Keyed by layer id; an unknown layer gets none.
 */
const icons: Record<string, ReactNode> = {
  // A pen nib.
  design: (
    <>
      <path d="M12 2.5 18.5 9l-3 8.5h-7L5.5 9z" />
      <path d="M12 2.5v8" />
      <circle cx="12" cy="12.2" r="1.7" />
      <path d="M8.5 21h7" />
    </>
  ),
  // Code brackets.
  languages: (
    <>
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m13.5 4.5-3 15" />
    </>
  ),
  // A browser window with a layout in it.
  frontend: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M2.5 8.5h19" />
      <path d="M5.75 6.25h.01M8.25 6.25h.01" />
      <rect x="5.5" y="11.5" width="5.5" height="5.5" rx="1" />
      <path d="M13.5 12.5h5M13.5 16h3" />
    </>
  ),
  // A screen and a phone.
  apps: (
    <>
      <rect x="2" y="4" width="12" height="9.5" rx="1.5" />
      <path d="M5.5 18h5M8 13.5V18" />
      <rect x="15.5" y="8" width="6.5" height="12" rx="1.5" />
      <path d="M18 17.5h1.5" />
    </>
  ),
  // A database.
  backend: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
      <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
    </>
  ),
  // A rocket.
  shipping: (
    <>
      <path d="M12 2.5c3 2.2 4.5 5.4 4.5 9.2l-1.8 3.8H9.3l-1.8-3.8c0-3.8 1.5-7 4.5-9.2z" />
      <circle cx="12" cy="9.5" r="1.8" />
      <path d="M7.6 12 4.5 14.6l.6 3.4 3.4-2.4M16.4 12l3.1 2.6-.6 3.4-3.4-2.4" />
      <path d="M10.5 18.5 12 21.5l1.5-3" />
    </>
  ),
}

export function LayerIcon({ id, className }: { id: string; className?: string }) {
  const icon = icons[id]
  if (!icon) return null
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {icon}
    </svg>
  )
}
