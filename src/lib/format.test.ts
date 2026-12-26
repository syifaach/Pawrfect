import { describe, expect, it } from 'vitest'
import { dateKey, daysSince, formatDaysAgo, formatKg, formatLongDate, formatMonth, formatTime, formatWhen, joinNames, matches } from './format'

const now = new Date(2026, 11, 9, 14, 30)
const at = (day: number, hour = 9, minute = 5) => new Date(2026, 11, day, hour, minute).toISOString()

describe('tanggal', () => {
  it('memakai tanggal lokal untuk kunci hari', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('menghitung selisih berdasarkan hari kalender, bukan 24 jam', () => {
    expect(daysSince(at(8, 23, 59), now)).toBe(1)
    expect(daysSince(at(9, 0, 1), now)).toBe(0)
    expect(daysSince(at(11), now)).toBe(-2)
  })

  it('menampilkan waktu relatif', () => {
    expect(formatWhen(at(9), now)).toBe('Hari ini, 09.05')
    expect(formatWhen(at(8), now)).toBe('Kemarin')
    expect(formatWhen(at(4), now)).toBe('4 Des')
  })

  it('menampilkan jumlah hari yang lalu', () => {
    expect(formatDaysAgo(at(9), now)).toBe('Hari ini')
    expect(formatDaysAgo(at(8), now)).toBe('Kemarin')
    expect(formatDaysAgo(at(4), now)).toBe('5 hari lalu')
  })

  it('memakai format Indonesia', () => {
    expect(formatLongDate(now)).toBe('Rabu, 9 Desember')
    expect(formatTime(at(9, 7, 3))).toBe('07.03')
    expect(formatMonth('2026-08')).toBe('Agu')
  })
})

describe('teks', () => {
  it('memakai koma desimal untuk berat', () => {
    expect(formatKg(3.8)).toBe('3,8')
    expect(formatKg(3)).toBe('3,0')
  })

  it('menggabungkan nama', () => {
    expect(joinNames([])).toBe('')
    expect(joinNames(['Mochi'])).toBe('Mochi')
    expect(joinNames(['Mochi', 'Oreo', 'Blu'])).toBe('Mochi, Oreo & Blu')
  })

  it('mencari tanpa membedakan huruf besar dan spasi di pinggir', () => {
    expect(matches('  MOC ', 'Mochi')).toBe(true)
    expect(matches('raka', 'Tono', 'Raka Wijaya')).toBe(true)
    expect(matches('xyz', 'Mochi')).toBe(false)
    expect(matches('', 'Mochi')).toBe(true)
  })
})
