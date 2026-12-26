import { createSeed, CURRENT_OWNER, DEMO_ADMIN, type Database } from '../data/seed'
import { dateKey } from '../lib/format'
import type { ContentItem } from '../types'
import { InvalidCredentialsError, type Api } from './api'

export const STORAGE_KEY = 'meowtopia:v1'

interface Options {
  storage?: Storage
  /** Jeda buatan supaya keadaan "memuat" terlihat seperti memakai server. */
  latency?: number
  now?: () => Date
}

function read(storage: Storage): Database | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Database) : null
  } catch {
    return null
  }
}

function subjectFrom(body: string): string {
  const line = body.trim().split('\n')[0] ?? ''
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line
}

/** Implementasi `Api` dengan data dummy yang disimpan di localStorage browser. */
export function createMockApi({ storage = localStorage, latency = 200, now = () => new Date() }: Options = {}): Api {
  // Selalu baca dari storage supaya tab website dan tab admin melihat data yang sama.
  const load = (): Database => {
    const saved = read(storage)
    if (saved) return saved
    const seed = createSeed(now())
    storage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }

  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, latency))

  const query = async <T>(select: (db: Database) => T): Promise<T> => {
    await wait()
    return select(load())
  }

  const mutate = async <T>(change: (db: Database) => T): Promise<T> => {
    await wait()
    const db = load()
    const result = change(db)
    storage.setItem(STORAGE_KEY, JSON.stringify(db))
    return result
  }

  const find = <T extends { id: string }>(items: T[], id: string): T => {
    const item = items.find((entry) => entry.id === id)
    if (!item) throw new Error(`Data dengan id "${id}" tidak ditemukan.`)
    return item
  }

  const log = (db: Database, text: string) => {
    db.activities = [{ id: crypto.randomUUID(), text, at: now().toISOString() }, ...db.activities].slice(0, 20)
  }

  return {
    async login({ email, password }) {
      await wait()
      if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) throw new InvalidCredentialsError()
      return { token: 'demo-token', name: DEMO_ADMIN.name, role: DEMO_ADMIN.role }
    },

    getSettings: () => query((db) => db.settings),
    saveSettings: (settings) => mutate((db) => {
      db.settings = settings
      log(db, 'Pengaturan website diperbarui.')
    }),

    getCats: () => query((db) => db.cats),
    addCat: ({ weightKg, ...cat }) => mutate((db) => {
      db.cats.unshift({
        ...cat,
        id: crypto.randomUUID(),
        owner: CURRENT_OWNER,
        status: 'review',
        coat: 'white',
        traits: [],
        weights: [{ month: dateKey(now()).slice(0, 7), kg: weightKg }],
      })
      log(db, `${CURRENT_OWNER} menambahkan profil ${cat.name}.`)
    }),
    setCatStatus: (id, status) => mutate((db) => {
      const cat = find(db.cats, id)
      cat.status = status
      log(db, `Profil ${cat.name} ${status === 'live' ? 'ditayangkan' : status === 'hidden' ? 'disembunyikan' : 'ditinjau ulang'}.`)
    }),

    getContent: () => query((db) => db.content),
    createContent: () => mutate((db) => {
      const item: ContentItem = { id: crypto.randomUUID(), category: 'Tips makan', title: '', body: '', published: false, tags: [] }
      db.content.unshift(item)
      return item
    }),
    updateContent: (id, input) => mutate((db) => {
      const item = find(db.content, id)
      if (item.category !== input.category) item.tags = []
      Object.assign(item, input)
      log(db, `${input.published ? 'Konten' : 'Draf'} “${input.title}” disimpan.`)
    }),
    deleteContent: (id) => mutate((db) => {
      const item = find(db.content, id)
      db.content = db.content.filter((entry) => entry.id !== id)
      log(db, `Konten “${item.title || 'Tanpa judul'}” dihapus.`)
    }),

    getMessages: () => query((db) => db.messages),
    sendMessage: ({ name, email, body }) => mutate((db) => {
      db.messages.unshift({ id: crypto.randomUUID(), name, email, body, subject: subjectFrom(body), sentAt: now().toISOString(), status: 'new' })
    }),
    markMessage: (id, status) => mutate((db) => {
      find(db.messages, id).status = status
    }),
    replyMessage: (id, reply) => mutate((db) => {
      const message = find(db.messages, id)
      message.status = 'replied'
      message.reply = reply
      log(db, `Pesan dari ${message.name} dibalas.`)
    }),

    getActivities: () => query((db) => db.activities),

    getCare: () => query((db) => db.care),
    logMeal: (id) => mutate((db) => {
      find(db.care.meals, id).doneOn = dateKey(now())
    }),
    setMealTimes: (times) => mutate((db) => {
      for (const meal of db.care.meals) meal.time = times[meal.id] ?? meal.time
      db.care.meals.sort((a, b) => a.time.localeCompare(b.time))
    }),
    scoopBox: (id) => mutate((db) => {
      const box = find(db.care.boxes, id)
      const at = now().toISOString()
      box.cleanliness = 100
      box.scoopedAt = at
      db.care.litterEvents.unshift({ id: crypto.randomUUID(), kind: 'scoop', text: `${box.name} diserok`, at })
    }),
  }
}
