import { dateKey } from '../lib/format'
import type { Activity, Care, Cat, ContentItem, Message, Settings, WeightEntry } from '../types'

/** Pemilik kucing yang dianggap sedang membuka website, sampai ada akun pengguna sungguhan. */
export const CURRENT_OWNER = 'Dinda Pratiwi'

/** Akun demo. Ganti dengan autentikasi backend sebelum dipakai sungguhan. */
export const DEMO_ADMIN = {
  email: 'admin@meowtopia.test',
  password: 'meong123',
  name: 'Tia Maharani',
  role: 'Pemilik',
} as const

export interface Database {
  cats: Cat[]
  content: ContentItem[]
  messages: Message[]
  settings: Settings
  care: Care
  activities: Activity[]
}

function daysFrom(now: Date, days: number, hour: number, minute = 0): string {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, minute).toISOString()
}

function hoursAgo(now: Date, hours: number): string {
  return new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString()
}

/** Riwayat berat, bulan terakhir adalah bulan ini. */
function weightHistory(now: Date, kilograms: number[]): WeightEntry[] {
  return kilograms.map((kg, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (kilograms.length - 1 - index), 1)
    return { month: dateKey(date).slice(0, 7), kg }
  })
}

/** Data dummy. Semua tanggal dihitung dari `now` supaya selalu terlihat baru. */
export function createSeed(now: Date = new Date()): Database {
  const today = dateKey(now)
  const oreoVaccine = daysFrom(now, 5, 10)

  const cat = (id: string, name: string, breed: string, age: string, owner: string, coat: Cat['coat'], more: Partial<Cat> = {}): Cat => ({
    id, name, breed, age, owner, coat, status: 'live', sex: 'Jantan', sterilized: true, traits: [], weights: [], ...more,
  })
  const content = (id: string, category: ContentItem['category'], title: string, body: string, tags: string[] = [], published = true): ContentItem => ({
    id, category, title, body, tags, published,
  })

  return {
    cats: [
      cat('abu', 'Abu', 'Domestik abu', '1 tahun', 'Bimo Santoso', 'grey', { status: 'review' }),
      cat('cimol', 'Cimol', 'Munchkin', '8 bulan', 'Citra Ayu', 'white', { status: 'review', sex: 'Betina', sterilized: false }),
      cat('pipo', 'Pipo', 'Ragdoll', '2 tahun', 'Citra Ayu', 'blue'),
      cat('luna', 'Luna', 'Domestik hitam', '3 tahun', 'Nadia Putri', 'dark', { sex: 'Betina' }),
      cat('miko', 'Miko', 'Siam', '2 tahun', 'Nadia Putri', 'white'),
      cat('bolu', 'Bolu', 'Persia', '5 tahun', 'Fajar Hidayat', 'grey', { status: 'hidden' }),
      cat('mochi', 'Mochi', 'Persia', '2 tahun', CURRENT_OWNER, 'white', {
        sex: 'Betina', motto: 'si manja tukang tidur', traits: ['Suka disisir', 'Pasir tofu'], weights: weightHistory(now, [3.4, 3.5, 3.6, 3.6, 3.7, 3.8]),
      }),
      cat('oreo', 'Oreo', 'Domestik hitam-putih', '4 tahun', CURRENT_OWNER, 'dark', {
        motto: 'raja sofa', traits: ['Sedang diet', 'Pasir bentonit'], nextVaccineAt: oreoVaccine, weights: weightHistory(now, [5.6, 5.6, 5.5, 5.4, 5.3, 5.2]),
      }),
      cat('blu', 'Blu', 'British Shorthair', '1 tahun', CURRENT_OWNER, 'blue', {
        sterilized: false, motto: 'si pemburu bola', traits: ['Super aktif', 'Makan kitten'], weights: weightHistory(now, [2.6, 3.0, 3.3, 3.6, 3.9, 4.1]),
      }),
      cat('kopi', 'Kopi', 'Bombay', '3 tahun', 'Sari Lestari', 'dark'),
      cat('susu', 'Susu', 'Angora', '3 tahun', 'Sari Lestari', 'white', { sex: 'Betina' }),
      cat('tono', 'Tono', 'Domestik abu', '6 tahun', 'Raka Wijaya', 'grey'),
    ],
    content: [
      content('tip-ganti', 'Tips makan', 'Ganti makanan pelan-pelan', 'Campur makanan lama dan baru sedikit demi sedikit selama sekitar seminggu supaya perut tidak kaget.'),
      content('tip-air', 'Tips makan', 'Air selalu segar', 'Wet food membantu asupan cairan; tetap ganti air minum setiap hari dan cuci mangkuknya.'),
      content('tip-treat', 'Tips makan', 'Treat secukupnya', 'Camilan sebaiknya hanya sebagian kecil dari asupan harian. Tanyakan porsi ideal ke dokter hewan.'),
      content('tip-kitten', 'Tips makan', 'Jadwal makan kitten', 'Kitten makan lebih sering dalam porsi kecil. Tanyakan jadwal yang pas ke dokter hewan.', [], false),
      content('pasir-bentonit', 'Panduan pasir', 'Bentonit', 'Menggumpal kuat dan mudah diserok. Pilih varian rendah debu.', ['Menggumpal', 'Ekonomis']),
      content('pasir-tofu', 'Panduan pasir', 'Tofu', 'Dari ampas kedelai, ringan dan ramah lingkungan. Favorit Mochi.', ['Ringan', 'Alami']),
      content('pasir-silika', 'Panduan pasir', 'Silika / kristal', 'Daya serap tinggi dan menahan bau, tapi tidak menggumpal.', ['Anti bau', 'Awet']),
      content('pasir-pinus', 'Panduan pasir', 'Pinus / kayu', 'Pelet alami beraroma kayu, menyerap cairan jadi serbuk.', ['Aroma alami', 'Bisa dikompos']),
      content('faq-gratis', 'Tanya jawab', 'Apakah Pawrfect gratis?', 'Fitur dasar seperti jadwal makan, pencatatan pasir, dan profil kucing bisa dipakai tanpa biaya.'),
      content('faq-jumlah', 'Tanya jawab', 'Berapa banyak kucing yang bisa didaftarkan?', 'Sebanyak yang kamu punya. Setiap kucing mendapat profil, grafik berat, dan pengingatnya sendiri.'),
      content('faq-keluarga', 'Tanya jawab', 'Bisa dipakai bareng keluarga?', 'Bisa. Undang anggota keluarga supaya semua tahu siapa yang sudah memberi makan atau menyerok pasir.'),
      content('faq-data', 'Tanya jawab', 'Apakah data kucing aman?', '[JELASKAN KEBIJAKAN DATA KAMU]', [], false),
    ],
    messages: [
      { id: 'm1', name: 'Raka Wijaya', email: 'raka@example.com', subject: 'Tombol pasir tidak berubah', body: 'Halo, setelah saya klik “Tandai sudah diserok”, status box Tono masih tertulis perlu diserok. Sudah saya coba dua kali lewat HP. Apa ada yang salah di akun saya?', sentAt: hoursAgo(now, 1), status: 'read' },
      { id: 'm2', name: 'Nadia Putri', email: 'nadia@example.com', subject: 'Bisa bagikan akun ke keluarga?', body: 'Adik saya ikut merawat Luna dan Miko. Apakah kami bisa memakai satu daftar kucing yang sama dari dua akun?', sentAt: hoursAgo(now, 4), status: 'new' },
      { id: 'm3', name: 'Bimo Santoso', email: 'bimo@example.com', subject: 'Kapan profil Abu tayang?', body: 'Saya baru menambahkan Abu kemarin malam. Berapa lama biasanya proses peninjauannya?', sentAt: hoursAgo(now, 6), status: 'new' },
      { id: 'm4', name: 'Sari Lestari', email: 'sari@example.com', subject: 'Ide: pengingat potong kuku', body: 'Pengingat vaksin sangat membantu. Boleh ditambah pengingat potong kuku juga? Kopi selalu kabur kalau kukunya sudah panjang.', sentAt: hoursAgo(now, 26), status: 'new' },
      { id: 'm5', name: CURRENT_OWNER, email: 'dinda@example.com', subject: 'Terima kasih untuk panduan pasir', body: 'Mochi akhirnya cocok dengan pasir tofu setelah saya baca panduannya. Terima kasih banyak!', sentAt: daysFrom(now, -2, 16), status: 'replied', reply: 'Senang sekali mendengarnya, Dinda! Salam untuk Mochi, Oreo, dan Blu.' },
      { id: 'm6', name: 'Citra Ayu', email: 'citra@example.com', subject: 'Berapa lama profil ditinjau?', body: 'Pipo sudah saya daftarkan. Kapan profilnya muncul?', sentAt: daysFrom(now, -3, 9), status: 'replied', reply: 'Hai Citra, profil Pipo sudah kami setujui dan sekarang tayang.' },
    ],
    settings: {
      siteName: 'Pawrfect',
      tagline: 'Pantau makan, pasir, dan kesehatan si meong dalam satu tempat yang lucu dan rapi.',
      contactEmail: '',
      hiddenPages: [],
      maintenance: false,
      team: [
        { id: 'tia', name: DEMO_ADMIN.name, role: 'Pemilik' },
        { id: 'reno', name: 'Reno Adi', role: 'Editor konten' },
        { id: 'maya', name: 'Maya Sofia', role: 'Moderator' },
      ],
    },
    care: {
      meals: [
        { id: 'sarapan', time: '07:00', name: 'Sarapan', menu: 'dry food 30 g / kucing', doneOn: today },
        { id: 'camilan', time: '12:00', name: 'Camilan', menu: '1 sachet treat', doneOn: today },
        { id: 'malam', time: '18:00', name: 'Makan malam', menu: 'wet food 1 pouch' },
      ],
      mealPlans: [
        { catName: 'Mochi', morning: 'Dry 25 g', noon: 'Treat 1', evening: 'Wet 1 pouch', note: 'Bulu panjang, tambah omega' },
        { catName: 'Oreo', morning: 'Dry 35 g', noon: '—', evening: 'Wet 1 pouch', note: 'Sedang diet ringan' },
        { catName: 'Blu', morning: 'Kitten 20 g', noon: 'Kitten 20 g', evening: 'Wet ½ pouch', note: 'Masa tumbuh, 3–4× sehari' },
      ],
      stock: [
        { id: 'salmon', name: 'Dry food salmon', type: 'Kering', left: 'Sisa 1,2 kg dari 3 kg', percent: 40, status: 'Cukup ±6 hari', daysLeft: 6 },
        { id: 'kitten', name: 'Dry food kitten', type: 'Kering', left: 'Sisa 800 g dari 1 kg', percent: 80, status: 'Aman' },
        { id: 'tuna', name: 'Wet food tuna', type: 'Basah', left: '8 pouch tersisa', percent: 55, status: 'Cukup ±3 hari', daysLeft: 3 },
        { id: 'ayam', name: 'Wet food ayam', type: 'Basah', left: '2 kaleng tersisa', percent: 15, status: 'Segera beli lagi' },
        { id: 'creamy', name: 'Creamy treat', type: 'Camilan', left: '12 stik tersisa', percent: 60, status: 'Aman' },
        { id: 'ikan', name: 'Freeze-dried ikan', type: 'Camilan', left: '¼ toples tersisa', percent: 25, status: 'Hampir habis' },
      ],
      boxes: [
        { id: 'tamu', name: 'Box ruang tamu', usedBy: 'Mochi & Blu', sand: 'Tofu', cleanliness: 85, scoopedAt: hoursAgo(now, 3), deepCleanedAt: daysFrom(now, -5, 9) },
        { id: 'kamar', name: 'Box kamar', usedBy: 'Oreo', sand: 'Bentonit', cleanliness: 35, scoopedAt: daysFrom(now, -1, 18), deepCleanedAt: daysFrom(now, -2, 19) },
      ],
      litterEvents: [
        { id: 'e1', kind: 'scoop', text: 'Box ruang tamu diserok', at: hoursAgo(now, 3) },
        { id: 'e2', kind: 'deep', text: 'Box kamar dikuras total, pasir baru', at: daysFrom(now, -2, 19) },
        { id: 'e3', kind: 'stock', text: 'Stok pasir tofu ditambah 2 pak', at: daysFrom(now, -3, 10, 15) },
      ],
      reminders: [
        { id: 'r1', title: 'Vaksin tahunan Oreo', detail: 'di klinik hewan langganan', at: oreoVaccine },
        { id: 'r2', title: 'Obat cacing Mochi', at: daysFrom(now, 9, 9) },
        { id: 'r3', title: 'Grooming Blu', at: daysFrom(now, 12, 9) },
      ],
      waterChangedAt: hoursAgo(now, 3),
    },
    activities: [
      { id: 'a1', text: 'Maya menyetujui profil Pipo.', at: hoursAgo(now, 2) },
      { id: 'a2', text: 'Reno menyimpan draf “Jadwal makan kitten”.', at: hoursAgo(now, 5) },
      { id: 'a3', text: 'Bimo Santoso menambahkan profil Abu.', at: daysFrom(now, -1, 20) },
      { id: 'a4', text: 'Reno memperbarui panduan pasir tofu.', at: daysFrom(now, -1, 14) },
    ],
  }
}
