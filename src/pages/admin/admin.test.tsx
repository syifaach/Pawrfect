import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../../services/mockApi'
import { card, heading, renderApp } from '../../test/renderApp'

describe('Ringkasan', () => {
  it('menghitung hal yang menunggu dari data', async () => {
    renderApp('/admin', { admin: true })
    await heading('Halo, Tia! Ada 7 hal menunggu.')
    expect(screen.getByText('3 pesan belum dibaca')).toBeInTheDocument()
    expect(screen.getByText('2 profil kucing baru')).toBeInTheDocument()
    expect(screen.getByText('2 konten masih draf')).toBeInTheDocument()
  })

  it('tidak memuat menu Pengguna', async () => {
    renderApp('/admin', { admin: true })
    const menu = within(await screen.findByRole('navigation', { name: 'Menu admin' }))
    expect(menu.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/admin', '/admin/kucing', '/admin/konten', '/admin/pesan', '/admin/pengaturan'])
  })

  it('menghilangkan tugas yang sudah beres', async () => {
    const api = createMockApi({ latency: 0 })
    await api.setCatStatus('abu', 'live')
    await api.setCatStatus('cimol', 'live')
    renderApp('/admin', { admin: true, api })
    await heading('Halo, Tia! Ada 5 hal menunggu.')
    expect(screen.queryByText(/profil kucing baru/)).not.toBeInTheDocument()
  })
})

describe('Kucing', () => {
  it('menyetujui profil lalu bisa menyembunyikannya', async () => {
    const { user } = renderApp('/admin/kucing', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Setujui profil Abu' }))
    expect(await screen.findByText('Profil Abu sudah tayang di website.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ditinjau (1)' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sembunyikan profil Abu' }))
    expect(await card('Abu').findByText('Disembunyikan')).toBeInTheDocument()
  })

  it('menggabungkan filter status dan pencarian pemilik', async () => {
    const { user } = renderApp('/admin/kucing', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Tayang (9)' }))
    await user.type(screen.getByRole('searchbox'), 'citra')
    expect(screen.getAllByRole('article').map((item) => item.getAttribute('aria-label'))).toEqual(['Pipo'])
  })

  it('memberi tahu jika perubahan gagal', async () => {
    const api = createMockApi({ latency: 0 })
    vi.spyOn(api, 'setCatStatus').mockRejectedValue(new Error('offline'))
    const { user } = renderApp('/admin/kucing', { admin: true, api })
    await user.click(await screen.findByRole('button', { name: 'Setujui profil Abu' }))
    expect(await screen.findByText(/gagal disimpan/)).toBeInTheDocument()
    expect(card('Abu').getByText('Ditinjau')).toBeInTheDocument()
  })
})

describe('Konten', () => {
  const list = () => within(screen.getByRole('list', { name: 'Daftar konten' }))

  it('membuat konten baru dan menayangkannya', async () => {
    const { user, api } = renderApp('/admin/konten', { admin: true })
    await user.click(await screen.findByRole('button', { name: '+ Tambah konten' }))
    expect(await screen.findByRole('button', { name: 'Semua (13)' })).toBeInTheDocument()
    expect(screen.getByLabelText('Judul')).toHaveValue('')
    await user.click(screen.getByRole('button', { name: 'Simpan perubahan' }))
    expect(screen.getByText('Isi judul dulu sebelum menyimpan.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Judul'), 'Mangkuk bersih')
    await user.click(screen.getByRole('switch', { name: 'Tayangkan di website' }))
    await user.click(screen.getByRole('button', { name: 'Simpan perubahan' }))
    expect(screen.getByText('Isi konten dulu sebelum menayangkan.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Isi'), 'Cuci setiap hari.')
    expect(card('Pratinjau').getByText('Cuci setiap hari.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Simpan perubahan' }))
    expect(await screen.findByText('“Mangkuk bersih” tersimpan.')).toBeInTheDocument()
    expect((await api.getContent())[0]).toMatchObject({ title: 'Mangkuk bersih', published: true })
  })

  it('tidak kehilangan editan saat berpindah konten', async () => {
    const { user, api } = renderApp('/admin/konten', { admin: true })
    await user.type(await screen.findByLabelText('Judul'), '!')
    await user.click(list().getByRole('button', { name: /Air selalu segar/ }))
    expect(screen.getByLabelText('Judul')).toHaveValue('Air selalu segar')
    await user.click(list().getByRole('button', { name: /belum disimpan/ }))
    expect(screen.getByLabelText('Judul')).toHaveValue('Ganti makanan pelan-pelan!')
    expect((await api.getContent())[0]?.title).toBe('Ganti makanan pelan-pelan')
  })

  it('meminta konfirmasi sebelum menghapus', async () => {
    const { user } = renderApp('/admin/konten', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Hapus' }))
    expect(screen.getByRole('button', { name: 'Semua (12)' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Yakin hapus?' }))
    expect(await screen.findByRole('button', { name: 'Semua (11)' })).toBeInTheDocument()
    expect(list().queryByText('Ganti makanan pelan-pelan')).not.toBeInTheDocument()
  })
})

describe('Pesan', () => {
  it('menandai pesan dibaca saat dibuka, dan bisa dikembalikan', async () => {
    const { user } = renderApp('/admin/pesan', { admin: true })
    await user.click(await screen.findByRole('button', { name: /Nadia Putri/ }))
    expect(await screen.findByRole('button', { name: 'Belum dibaca (2)' })).toBeInTheDocument()
    expect(screen.getByLabelText('2 belum dibaca')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tandai belum dibaca' }))
    expect(await screen.findByRole('button', { name: 'Belum dibaca (3)' })).toBeInTheDocument()
  })

  it('menyimpan balasan dan menolak balasan kosong', async () => {
    const { user } = renderApp('/admin/pesan', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Kirim balasan' }))
    expect(screen.getByText('Tulis balasan dulu sebelum mengirim.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Balasan'), 'Sudah kami perbaiki.')
    await user.click(screen.getByRole('button', { name: 'Kirim balasan' }))
    expect(await screen.findByText('Balasan untuk Raka Wijaya tersimpan.')).toBeInTheDocument()
    expect(card('Isi pesan').getByText('Sudah kami perbaiki.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Balasan')).not.toBeInTheDocument()
  })
})

describe('Pengaturan', () => {
  it('menyimpan identitas dan peran tim', async () => {
    const { user, api } = renderApp('/admin/pengaturan', { admin: true })
    const name = await screen.findByLabelText('Nama website')
    await user.clear(name)
    await user.type(name, 'Rumah Meong')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Peran Reno Adi' }), 'Moderator')
    expect((await api.getSettings()).siteName).toBe('Pawrfect')
    await user.click(screen.getByRole('button', { name: 'Simpan pengaturan' }))
    expect(await screen.findByText('Pengaturan tersimpan.')).toBeInTheDocument()
    const saved = await api.getSettings()
    expect(saved.siteName).toBe('Rumah Meong')
    expect(saved.team.find((member) => member.id === 'reno')?.role).toBe('Moderator')
  })

  it('tidak mengizinkan Dashboard disembunyikan', async () => {
    renderApp('/admin/pengaturan', { admin: true })
    expect(await screen.findByRole('switch', { name: 'Dashboard' })).toBeDisabled()
  })
})

describe('Pengaruh admin ke website', () => {
  it('menyembunyikan halaman dari menu dan alamat langsung', async () => {
    const { user, api, unmount } = renderApp('/admin/pengaturan', { admin: true })
    await user.click(await screen.findByRole('switch', { name: 'Food' }))
    await user.click(screen.getByRole('button', { name: 'Simpan pengaturan' }))
    await screen.findByText('Pengaturan tersimpan.')
    unmount()
    renderApp('/food', { api })
    await heading('Halaman ini sedang disembunyikan.')
    expect(within(screen.getByRole('navigation', { name: 'Menu utama' })).queryByRole('link', { name: 'Food' })).not.toBeInTheDocument()
  })

  it('menutup website saat mode perawatan, tapi admin tetap bisa masuk', async () => {
    const { user, api, unmount } = renderApp('/admin/pengaturan', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Aktifkan mode perawatan' }))
    expect(await screen.findByRole('button', { name: 'Buka website lagi' })).toBeInTheDocument()
    unmount()
    const site = renderApp('/', { api })
    expect(await heading(/Kami sedang bersih-bersih/)).toBeInTheDocument()
    site.unmount()
    renderApp('/admin', { admin: true, api })
    expect(await heading(/Halo, Tia/)).toBeInTheDocument()
  })

  it('menampilkan kucing baru setelah disetujui', async () => {
    const api = createMockApi({ latency: 0 })
    await api.addCat({ name: 'Kiko', breed: 'Persia', age: '1 tahun', sex: 'Jantan', sterilized: false, weightKg: 3.2 })
    const admin = renderApp('/admin/kucing', { admin: true, api })
    await admin.user.click(await screen.findByRole('button', { name: 'Setujui profil Kiko' }))
    await screen.findByText('Profil Kiko sudah tayang di website.')
    admin.unmount()
    renderApp('/cats', { api })
    expect(await screen.findByRole('article', { name: 'Kiko' })).toBeInTheDocument()
  })
})
