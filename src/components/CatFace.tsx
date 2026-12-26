import type { Coat } from '../types'

const FUR: Record<Coat, string> = { white: '#FFFFFF', blue: '#9EC3EC', grey: '#C9CED9', dark: '#3B404D' }

/** Ilustrasi pengganti foto, warnanya mengikuti warna bulu. */
export function CatFace({ coat, label, whiskers = false }: { coat: Coat; label?: string; whiskers?: boolean }) {
  const ink = coat === 'dark' ? '#FFFFFF' : '#23262F'
  const ear = coat === 'white' ? '#CFE2F8' : '#FFFFFF'
  return (
    <svg className="cat-face" viewBox="0 0 200 186" fill="none" stroke="#23262F" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <path d="M38 92 46 26l44 30h20l44-30 8 66c0 50-28 82-62 82S38 142 38 92Z" fill={FUR[coat]} />
      <path d="M52 50 56 76 74 62Z" fill={ear} /><path d="M148 50 144 76 126 62Z" fill={ear} />
      <ellipse cx="76" cy="108" rx="7" ry="10" fill={ink} stroke="none" /><ellipse cx="124" cy="108" rx="7" ry="10" fill={ink} stroke="none" />
      <path d="M94 128h12l-6 7z" fill={ink} stroke={ink} /><path d="M100 135c0 8-12 10-16 4M100 135c0 8 12 10 16 4" stroke={ink} />
      {whiskers && <path d="M60 128 24 122M60 136 26 142M140 128l36-6M140 136l34 6" />}
    </svg>
  )
}
