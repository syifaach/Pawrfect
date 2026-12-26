import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed'
import { nextDeepClean, nextMeal, ownCats, publishedContent, upcomingReminders } from './care'
import { dateKey } from './format'

const now = new Date(2026, 11, 9, 14, 30)
const seed = createSeed(now)

describe('aturan perawatan', () => {
  it('hanya menampilkan kucing sendiri yang sudah tayang', () => {
    expect(ownCats(seed.cats).map((cat) => cat.name)).toEqual(['Mochi', 'Oreo', 'Blu'])
    const hidden = seed.cats.map((cat) => (cat.id === 'oreo' ? { ...cat, status: 'hidden' as const } : cat))
    expect(ownCats(hidden).map((cat) => cat.name)).toEqual(['Mochi', 'Blu'])
  })

  it('tidak membocorkan konten draf', () => {
    expect(publishedContent(seed.content, 'Tips makan').map((item) => item.title)).not.toContain('Jadwal makan kitten')
  })

  it('menghitung jadwal kuras tujuh hari setelah box yang paling lama', () => {
    expect(dateKey(nextDeepClean(seed.care.boxes, now)!)).toBe('2026-12-11')
    expect(nextDeepClean(seed.care.boxes, new Date(2027, 0, 1))).toEqual(new Date(2027, 0, 1))
    expect(nextDeepClean([], now)).toBeUndefined()
  })

  it('melewati pengingat yang sudah lewat dan mengurutkan sisanya', () => {
    const later = new Date(2026, 11, 15)
    expect(upcomingReminders([...seed.care.reminders].reverse(), later).map((item) => item.title)).toEqual(['Obat cacing Mochi', 'Grooming Blu'])
  })

  it('memulai lagi catatan makan di hari baru', () => {
    expect(nextMeal(seed.care.meals, '2026-12-09')?.name).toBe('Makan malam')
    expect(nextMeal(seed.care.meals, '2026-12-10')?.name).toBe('Sarapan')
  })
})
