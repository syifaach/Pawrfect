export type CatStatus = 'review' | 'live' | 'hidden'
export type Coat = 'white' | 'blue' | 'grey' | 'dark'
export type Sex = 'Betina' | 'Jantan'

export interface WeightEntry {
  /** Bulan dalam format YYYY-MM. */
  month: string
  kg: number
}

export interface Cat {
  id: string
  name: string
  breed: string
  age: string
  owner: string
  status: CatStatus
  coat: Coat
  sex: Sex
  sterilized: boolean
  /** Tanggal vaksin berikutnya (ISO). Kosong berarti vaksin sudah lengkap. */
  nextVaccineAt?: string
  motto?: string
  traits: string[]
  weights: WeightEntry[]
}

export interface NewCat {
  name: string
  breed: string
  age: string
  sex: Sex
  sterilized: boolean
  weightKg: number
}

export type ContentCategory = 'Tips makan' | 'Panduan pasir' | 'Tanya jawab'

export interface ContentItem {
  id: string
  category: ContentCategory
  title: string
  body: string
  published: boolean
  tags: string[]
}

export type ContentInput = Pick<ContentItem, 'category' | 'title' | 'body' | 'published'>

export type MessageStatus = 'new' | 'read' | 'replied'

export interface Message {
  id: string
  name: string
  email: string
  subject: string
  body: string
  sentAt: string
  status: MessageStatus
  reply?: string
}

export interface NewMessage {
  name: string
  email: string
  body: string
}

export type SitePage = 'dashboard' | 'food' | 'litter' | 'cats' | 'about'
export type TeamRole = 'Pemilik' | 'Editor konten' | 'Moderator'

export interface TeamMember {
  id: string
  name: string
  role: TeamRole
}

export interface Settings {
  siteName: string
  tagline: string
  contactEmail: string
  hiddenPages: SitePage[]
  maintenance: boolean
  team: TeamMember[]
}

export interface Meal {
  id: string
  time: string
  name: string
  menu: string
  /** Tanggal (YYYY-MM-DD) terakhir kali makan ini dicatat selesai. */
  doneOn?: string
}

export interface MealPlan {
  catName: string
  morning: string
  noon: string
  evening: string
  note: string
}

export type FoodType = 'Kering' | 'Basah' | 'Camilan'

export interface FoodItem {
  id: string
  name: string
  type: FoodType
  left: string
  percent: number
  status: string
  daysLeft?: number
}

export interface LitterBox {
  id: string
  name: string
  usedBy: string
  sand: string
  cleanliness: number
  scoopedAt: string
  deepCleanedAt: string
}

export interface LitterEvent {
  id: string
  kind: 'scoop' | 'deep' | 'stock'
  text: string
  at: string
}

export interface Reminder {
  id: string
  title: string
  detail?: string
  at: string
}

/** Data perawatan milik pengguna yang sedang membuka website. */
export interface Care {
  meals: Meal[]
  mealPlans: MealPlan[]
  stock: FoodItem[]
  boxes: LitterBox[]
  litterEvents: LitterEvent[]
  reminders: Reminder[]
  waterChangedAt: string
}

export interface Activity {
  id: string
  text: string
  at: string
}

export interface AdminSession {
  token: string
  name: string
  role: TeamRole
}

export interface Credentials {
  email: string
  password: string
}
