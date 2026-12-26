import type {
  Activity, AdminSession, Care, Cat, CatStatus, ContentInput, ContentItem, Credentials, Message, NewCat, NewMessage, Settings,
} from '../types'

/**
 * Kontrak antara tampilan dan sumber data.
 * Saat backend siap, buat implementasi baru (misalnya `httpApi`) dengan bentuk yang sama,
 * lalu ganti di `src/main.tsx`. Komponen tidak perlu diubah.
 */
export interface Api {
  login(credentials: Credentials): Promise<AdminSession>

  getSettings(): Promise<Settings>
  saveSettings(settings: Settings): Promise<void>

  getCats(): Promise<Cat[]>
  addCat(cat: NewCat): Promise<void>
  setCatStatus(id: string, status: CatStatus): Promise<void>

  getContent(): Promise<ContentItem[]>
  /** Mengembalikan item baru supaya bisa langsung dipilih di editor. */
  createContent(): Promise<ContentItem>
  updateContent(id: string, input: ContentInput): Promise<void>
  deleteContent(id: string): Promise<void>

  getMessages(): Promise<Message[]>
  sendMessage(message: NewMessage): Promise<void>
  markMessage(id: string, status: 'new' | 'read'): Promise<void>
  replyMessage(id: string, reply: string): Promise<void>

  getActivities(): Promise<Activity[]>

  getCare(): Promise<Care>
  logMeal(id: string): Promise<void>
  setMealTimes(times: Record<string, string>): Promise<void>
  scoopBox(id: string): Promise<void>
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Email atau kata sandi salah.')
    this.name = 'InvalidCredentialsError'
  }
}
