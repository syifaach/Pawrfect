import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../../services/mockApi'
import { card, heading, renderApp } from '../../test/renderApp'

describe('Dashboard', () => {
  it('menampilkan ringkasan dari data dummy', async () => {
    renderApp('/')
    await heading(/Halo, Pawrents/)
    const summary = within(screen.getByRole('region', { name: 'Ringkasan' }))
    expect(summary.getByText('Mochi, Oreo & Blu')).toBeInTheDocument()
    expect(summary.getByText('6 hari')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Vaksin tahunan Oreo' })).toBeInTheDocument()
    expect(screen.getAllByText('Selesai')).toHaveLength(2)
  })

  it('berpindah halaman lewat menu', async () => {
    const { user } = renderApp('/')
    await heading(/Halo, Pawrents/)
    const menu = within(screen.getByRole('navigation', { name: 'Menu utama' }))
    for (const [link, title] of [['Food', /Menu harian/], ['Pasir', /Pasir bersih/], ['Cats', /Kenalan sama geng/], ['About', /Dibuat oleh pecinta/]] as const) {
      await user.click(menu.getByRole('link', { name: link }))
      expect(await heading(title)).toBeInTheDocument()
      expect(menu.getByRole('link', { name: link })).toHaveAttribute('aria-current', 'page')
    }
  })
})

describe('Food', () => {
  it('menyaring stok menurut jenis', async () => {
    const { user } = renderApp('/food')
    await heading(/Menu harian/)
    await user.click(screen.getByRole('button', { name: 'Basah' }))
    expect(screen.getByRole('heading', { name: 'Wet food tuna' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Dry food salmon' })).not.toBeInTheDocument()
  })

  it('mencatat makan berikutnya sampai semua selesai', async () => {
    const { user } = renderApp('/food')
    await heading(/Menu harian/)
    expect(screen.getByText('2/3')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '+ Catat pemberian makan' }))
    expect(await screen.findByText('3/3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+ Catat pemberian makan' })).toBeDisabled()
  })

  it('mengubah jam makan', async () => {
    const { user } = renderApp('/food')
    await heading(/Menu harian/)
    await user.click(screen.getByRole('button', { name: 'Atur jadwal' }))
    const dinner = screen.getByLabelText('Makan malam')
    await user.clear(dinner)
    await user.type(dinner, '19:30')
    await user.click(screen.getByRole('button', { name: 'Simpan jadwal' }))
    expect(await screen.findByText(/Makan malam pukul 19\.30/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Simpan jadwal' })).not.toBeInTheDocument()
  })

  it('tidak menampilkan tips yang masih draf', async () => {
    renderApp('/food')
    await heading('Air selalu segar')
    expect(screen.queryByRole('heading', { name: 'Jadwal makan kitten' })).not.toBeInTheDocument()
  })
})

describe('Pasir', () => {
  it('menandai box bersih dan mencatat riwayatnya', async () => {
    const { user } = renderApp('/pasir')
    await heading(/Pasir bersih/)
    expect(card('Box kamar').getByText('Perlu diserok')).toBeInTheDocument()
    await user.click(card('Box kamar').getByRole('button', { name: 'Tandai sudah diserok' }))
    expect(await screen.findByText('Box kamar diserok')).toBeInTheDocument()
    expect(card('Box kamar').getByText('Bersih')).toBeInTheDocument()
    expect(card('Box kamar').getByText('100%')).toBeInTheDocument()
  })
})

describe('Cats', () => {
  it('hanya menampilkan kucing sendiri dan bisa dicari', async () => {
    const { user } = renderApp('/cats')
    await heading(/Kenalan sama geng/)
    expect(screen.getAllByRole('article').map((item) => item.getAttribute('aria-label'))).toEqual(['Mochi', 'Oreo', 'Blu'])
    await user.type(screen.getByRole('searchbox', { name: 'Cari kucing' }), 'ore')
    expect(screen.getAllByRole('article')).toHaveLength(1)
    await user.type(screen.getByRole('searchbox', { name: 'Cari kucing' }), 'zzz')
    expect(screen.getByText(/Tidak ada kucing bernama/)).toBeInTheDocument()
  })

  it('mengganti kucing pada grafik berat', async () => {
    const { user } = renderApp('/cats')
    await heading('Grafik berat · Mochi')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Pilih kucing untuk grafik' }), 'Oreo')
    expect(await heading('Grafik berat · Oreo')).toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: /Berat per bulan/ })).getByText('5,2')).toBeInTheDocument()
  })

  it('mengirim kucing baru untuk ditinjau', async () => {
    const { user, api } = renderApp('/cats/baru')
    await heading('Tambah anggota baru')
    await user.type(screen.getByLabelText('Nama'), 'Kiko')
    await user.type(screen.getByLabelText('Ras'), 'Persia')
    await user.type(screen.getByLabelText('Umur'), '1 tahun')
    await user.type(screen.getByLabelText('Berat (kg)'), '3.2')
    await user.click(screen.getByRole('button', { name: 'Kirim untuk ditinjau' }))
    expect(await screen.findByText(/Profil Kiko terkirim/)).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Kiko' })).not.toBeInTheDocument()
    expect((await api.getCats())[0]).toMatchObject({ name: 'Kiko', status: 'review' })
  })
})

describe('About', () => {
  it('membuka satu jawaban pada satu waktu', async () => {
    const { user } = renderApp('/about')
    await heading(/Dibuat oleh pecinta/)
    expect(screen.getByText(/Fitur dasar/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Bisa dipakai bareng keluarga?' }))
    expect(screen.getByText(/Undang anggota keluarga/)).toBeInTheDocument()
    expect(screen.queryByText(/Fitur dasar/)).not.toBeInTheDocument()
  })

  it('mengirim pesan lalu mengosongkan form', async () => {
    const { user, api } = renderApp('/about')
    await heading('Sapa kami')
    await user.type(screen.getByLabelText('Nama'), 'Lala')
    await user.type(screen.getByLabelText('Email'), 'lala@example.com')
    await user.type(screen.getByLabelText('Pesan'), 'Halo!')
    await user.click(screen.getByRole('button', { name: 'Kirim pesan' }))
    expect(await screen.findByText('Pesan terkirim. Terima kasih!')).toBeInTheDocument()
    expect(screen.getByLabelText('Pesan')).toHaveValue('')
    expect((await api.getMessages())[0]).toMatchObject({ name: 'Lala', status: 'new' })
  })

  it('mempertahankan isian jika pengiriman gagal', async () => {
    const api = createMockApi({ latency: 0 })
    vi.spyOn(api, 'sendMessage').mockRejectedValue(new Error('offline'))
    const { user } = renderApp('/about', { api })
    await heading('Sapa kami')
    await user.type(screen.getByLabelText('Nama'), 'Lala')
    await user.type(screen.getByLabelText('Email'), 'lala@example.com')
    await user.type(screen.getByLabelText('Pesan'), 'Halo!')
    await user.click(screen.getByRole('button', { name: 'Kirim pesan' }))
    expect(await screen.findByText(/gagal disimpan/)).toBeInTheDocument()
    expect(screen.getByLabelText('Pesan')).toHaveValue('Halo!')
  })
})

describe('Keadaan khusus', () => {
  it('menawarkan coba lagi jika data gagal dimuat', async () => {
    const api = createMockApi({ latency: 0 })
    vi.spyOn(api, 'getCats').mockRejectedValueOnce(new Error('offline'))
    const { user } = renderApp('/', { api })
    await heading('Data gagal dimuat.')
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(await heading(/Halo, Pawrents/)).toBeInTheDocument()
  })

  it('menampilkan halaman tidak ditemukan', async () => {
    renderApp('/tidak-ada')
    expect(await heading('Halaman tidak ditemukan.')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toMatch(/Tidak ditemukan/))
  })
})
