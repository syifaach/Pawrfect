import type { CatStatus, SitePage, TeamRole } from '../types'

export const CAT_STATUS: Record<CatStatus, { label: string; tone: 'wait' | 'blue' | 'dark'; action: string; next: CatStatus }> = {
  review: { label: 'Ditinjau', tone: 'wait', action: 'Setujui', next: 'live' },
  live: { label: 'Tayang', tone: 'blue', action: 'Sembunyikan', next: 'hidden' },
  hidden: { label: 'Disembunyikan', tone: 'dark', action: 'Tayangkan lagi', next: 'live' },
}

export const SITE_PAGES: { id: SitePage; path: string; label: string; note: string }[] = [
  { id: 'dashboard', path: '/', label: 'Dashboard', note: 'Halaman utama, selalu tampil' },
  { id: 'food', path: '/food', label: 'Food', note: 'Jadwal makan, stok, dan tips' },
  { id: 'litter', path: '/pasir', label: 'Pasir', note: 'Status litter box dan panduan' },
  { id: 'cats', path: '/cats', label: 'Cats', note: 'Profil kucing' },
  { id: 'about', path: '/about', label: 'About', note: 'Cerita, tanya jawab, form kontak' },
]

export const ROLE_ABILITY: Record<TeamRole, string> = {
  Pemilik: 'Semua hal, termasuk pengaturan ini',
  'Editor konten': 'Menulis dan menayangkan konten',
  Moderator: 'Meninjau profil kucing dan membalas pesan',
}
