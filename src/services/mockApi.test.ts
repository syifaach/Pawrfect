import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_ADMIN } from '../data/seed'
import { InvalidCredentialsError, type Api } from './api'
import { createMockApi, STORAGE_KEY } from './mockApi'

let api: Api
beforeEach(() => { api = createMockApi({ latency: 0 }) })

describe('mockApi', () => {
  it('menerima akun demo dan menolak yang lain', async () => {
    await expect(api.login({ email: ' ADMIN@meowtopia.test ', password: DEMO_ADMIN.password })).resolves.toMatchObject({ name: 'Tia Maharani', role: 'Pemilik' })
    await expect(api.login({ email: DEMO_ADMIN.email, password: 'salah' })).rejects.toBeInstanceOf(InvalidCredentialsError)
    await expect(api.login({ email: 'lain@meowtopia.test', password: DEMO_ADMIN.password })).rejects.toBeInstanceOf(InvalidCredentialsError)
  })

  it('menyimpan perubahan sehingga terlihat oleh tab lain', async () => {
    await api.setCatStatus('abu', 'live')
    const cats = await createMockApi({ latency: 0 }).getCats()
    expect(cats.find((cat) => cat.id === 'abu')?.status).toBe('live')
  })

  it('kembali ke data awal jika isi storage rusak', async () => {
    localStorage.setItem(STORAGE_KEY, '{rusak')
    await expect(api.getCats()).resolves.toHaveLength(12)
  })

  it('menahan kucing baru untuk ditinjau', async () => {
    await api.addCat({ name: 'Kiko', breed: 'Persia', age: '1 tahun', sex: 'Jantan', sterilized: false, weightKg: 3.2 })
    const [first] = await api.getCats()
    expect(first).toMatchObject({ name: 'Kiko', status: 'review', owner: 'Dinda Pratiwi', weights: [{ kg: 3.2 }] })
  })

  it('membuat, mengubah, dan menghapus konten', async () => {
    const item = await api.createContent()
    expect(item.published).toBe(false)
    await api.updateContent(item.id, { category: 'Tanya jawab', title: 'Baru', body: 'Isi', published: true })
    expect((await api.getContent()).find((entry) => entry.id === item.id)).toMatchObject({ title: 'Baru', category: 'Tanya jawab', published: true })
    await api.deleteContent(item.id)
    expect((await api.getContent()).some((entry) => entry.id === item.id)).toBe(false)
  })

  it('membuat judul singkat dari baris pertama pesan', async () => {
    await api.sendMessage({ name: 'A', email: 'a@example.com', body: `${'kucing '.repeat(12)}\nbaris dua` })
    const [message] = await api.getMessages()
    expect(message?.status).toBe('new')
    expect(message?.subject.length).toBeLessThanOrEqual(48)
    expect(message?.subject).toMatch(/…$/)
  })

  it('menyimpan balasan dan mencatat aktivitas', async () => {
    await api.replyMessage('m2', 'Bisa!')
    expect((await api.getMessages()).find((message) => message.id === 'm2')).toMatchObject({ status: 'replied', reply: 'Bisa!' })
    expect((await api.getActivities())[0]?.text).toBe('Pesan dari Nadia Putri dibalas.')
  })

  it('mengurutkan ulang jadwal makan setelah jamnya diubah', async () => {
    await api.setMealTimes({ camilan: '20:00' })
    expect((await api.getCare()).meals.map((meal) => meal.id)).toEqual(['sarapan', 'malam', 'camilan'])
  })

  it('menolak id yang tidak ada', async () => {
    await expect(api.scoopBox('hilang')).rejects.toThrow('tidak ditemukan')
  })
})
