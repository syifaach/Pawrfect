import type { ReactNode } from 'react'

const PATHS = {
  home: <><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" /><path d="M10 20v-6h4v6" /></>,
  cat: <><path d="M4.5 10.5 5 3l4.700 3.700h4.600L19 3l.5 7.500c0 6-3 9.700-7.500 9.700s-7.500-3.700-7.500-9.700Z" /><path d="M9 12v.5M15 12v.5M11 15.500h2" /></>,
  doc: <><path d="M6 3h8l4 4v14H6Z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
  sliders: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  external: <path d="M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9" />,
  logout: <path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" />,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></>,
  bowl: <><path d="M4 11h16l-1.500 8a2 2 0 0 1-2 1.600h-9a2 2 0 0 1-2-1.600Z" /><path d="M8 11c0-3 2-5 4-5s4 2 4 5" /></>,
  heart: <path d="M20.800 4.600a5.500 5.500 0 0 0-7.800 0L12 5.700l-1-1.100a5.500 5.500 0 0 0-7.800 7.800L12 21l8.800-8.600a5.500 5.500 0 0 0 0-7.800Z" />,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
  people: <><circle cx="9" cy="8" r="3.5" /><path d="M2.500 20c.8-3.500 3.400-5.500 6.500-5.500s5.700 2 6.500 5.500" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.400 0 4 1.600 4.500 4.500" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m6 9 6 6 6-6" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}

export function Logo() {
  return (
    <span className="logo-mark">
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="#23262F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 14 7 4l6 5h6l6-5 1 10c0 8-4 13-10 13S6 22 6 14Z" /><circle cx="12" cy="16" r="1" fill="#23262F" /><circle cx="20" cy="16" r="1" fill="#23262F" /><path d="M15 20h2l-1 1.4z" />
      </svg>
    </span>
  )
}
