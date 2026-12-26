import { CURRENT_OWNER } from '../data/seed'
import type { Cat, ContentCategory, ContentItem, LitterBox, Meal, Reminder } from '../types'

/** Di bawah angka ini litter box dianggap perlu diserok. */
export const CLEAN_THRESHOLD = 60
const DEEP_CLEAN_EVERY_DAYS = 7

/** Kucing milik pengguna saat ini yang sudah disetujui admin. */
export function ownCats(cats: Cat[]): Cat[] {
  return cats.filter((cat) => cat.owner === CURRENT_OWNER && cat.status === 'live')
}

export function publishedContent(items: ContentItem[], category: ContentCategory): ContentItem[] {
  return items.filter((item) => item.published && item.category === category)
}

export function upcomingReminders(reminders: Reminder[], now: Date): Reminder[] {
  return reminders.filter((item) => new Date(item.at) >= now).sort((a, b) => a.at.localeCompare(b.at))
}

export function nextMeal(meals: Meal[], today: string): Meal | undefined {
  return meals.find((meal) => meal.doneOn !== today)
}

/** Tanggal kuras total berikutnya. Jadwal yang terlewat dianggap jatuh hari ini. */
export function nextDeepClean(boxes: LitterBox[], now: Date): Date | undefined {
  const oldest = boxes.map((box) => box.deepCleanedAt).sort()[0]
  if (!oldest) return undefined
  const due = new Date(oldest)
  due.setDate(due.getDate() + DEEP_CLEAN_EVERY_DAYS)
  return due < now ? now : due
}
