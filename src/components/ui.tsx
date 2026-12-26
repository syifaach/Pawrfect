import type { ReactNode } from 'react'
import { Icon } from './Icon'

export type Tone = 'plain' | 'blue' | 'dark' | 'wait'

export function Chip({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`chip chip-${tone}`}>{children}</span>
}

export interface TabOption<T extends string> {
  value: T
  label: string
  count?: number
}

export function FilterTabs<T extends string>({ label, options, value, onChange }: { label: string; options: TabOption<T>[]; value: T; onChange(value: T): void }) {
  return (
    <div role="group" aria-label={label} className="cluster">
      {options.map((option) => (
        <button key={option.value} type="button" className={option.value === value ? 'btn btn-dark' : 'btn'} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}{option.count !== undefined && ` (${option.count})`}
        </button>
      ))}
    </div>
  )
}

export function SearchField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange(value: string): void }) {
  return (
    <label className="search">
      <Icon name="search" size={18} />
      <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function Switch({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange(checked: boolean): void }) {
  return (
    <button type="button" role="switch" className="switch" aria-label={label} aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}>
      <span><i /></span>
    </button>
  )
}

export function Meter({ label, percent, low, outlined }: { label: string; percent: number; low?: boolean; outlined?: boolean }) {
  return (
    <div className={outlined ? 'meter meter-outlined' : 'meter'} role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={low ? 'low' : undefined} style={{ width: `${percent}%` }} />
    </div>
  )
}

export function Notice({ children }: { children: string }) {
  return <p role="status" className="notice">{children}</p>
}

export function SelectField({ children, ...props }: React.ComponentProps<'select'>) {
  return (
    <span className="select">
      <select className="input" {...props}>{children}</select>
      <Icon name="chevron" size={18} />
    </span>
  )
}

export function FullMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="full-message">
      <h1>{title}</h1>
      {children}
    </main>
  )
}
