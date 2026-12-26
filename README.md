# Meowtopia

Frontend website kucing dan ruang adminnya, dibuat dengan React, TypeScript, dan Vite. Belum ada backend: semua data adalah data dummy yang disimpan di browser.

## Menjalankan

Butuh Node.js 22.12 atau lebih baru.

```bash
npm install
npm run dev
```

Website ada di http://localhost:5173 dan admin di http://localhost:5173/admin.

Akun demo admin: `admin@meowtopia.test`, kata sandi `meong123`.

| Perintah | Kegunaan |
| --- | --- |
| `npm test` | Menjalankan semua unit test |
| `npm run test:watch` | Menjalankan test ulang setiap ada perubahan |
| `npm run test:coverage` | Test dengan laporan cakupan |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npm run build` | Memeriksa tipe, lalu membuat versi produksi di `dist` |

## Halaman

| Alamat | Isi |
| --- | --- |
| `/`, `/food`, `/pasir`, `/cats`, `/about` | Website |
| `/cats/baru` | Form menambah kucing |
| `/admin/login` | Login admin |
| `/admin`, `/admin/kucing`, `/admin/konten`, `/admin/pesan`, `/admin/pengaturan` | Ruang admin, wajib login |

## Susunan kode

- `src/pages`: satu file per halaman, dibagi `site` dan `admin`
- `src/components`: layout dan komponen bersama
- `src/context`: sesi login dan data
- `src/services`: `api.ts` berisi kontrak data, `mockApi.ts` berisi versi dummy
- `src/data/seed.ts`: isi data dummy dan akun demo
- `src/lib`: aturan dan format tanggal, angka, dan label

## Data dummy

Perubahan disimpan di localStorage dengan kunci `meowtopia:v1`, jadi tetap ada setelah halaman dimuat ulang. Untuk kembali ke data awal, jalankan ini di console browser lalu muat ulang:

```js
localStorage.removeItem('meowtopia:v1')
```

Website dianggap dibuka oleh satu pengguna, Dinda Pratiwi (`CURRENT_OWNER` di `seed.ts`), karena akun pengguna belum ada.

## Saat backend siap

1. Buat implementasi baru dari `Api` di `src/services`, misalnya `httpApi.ts`.
2. Ganti `createMockApi()` di `src/main.tsx` dengan implementasi itu.
3. Hapus akun demo dari `seed.ts` dan `LoginPage.tsx`.

Login saat ini hanya menjaga tampilan. Kata sandinya ikut terkirim ke browser, jadi jangan dipakai di internet sebelum ada backend yang memeriksa login dan hak akses di setiap permintaan. Peran Editor konten dan Moderator juga baru bisa dipilih, belum membatasi akses. Balasan pesan hanya tersimpan, belum dikirim lewat email.
