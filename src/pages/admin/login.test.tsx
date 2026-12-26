import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SESSION_KEY } from '../../context/AuthContext'
import { DEMO_ADMIN } from '../../data/seed'
import { createMockApi } from '../../services/mockApi'
import { heading, renderApp } from '../../test/renderApp'

async function signIn(user: ReturnType<typeof renderApp>['user'], password: string = DEMO_ADMIN.password) {
  await user.type(await screen.findByLabelText('Email'), DEMO_ADMIN.email)
  await user.type(screen.getByLabelText('Kata sandi'), password)
  await user.click(screen.getByRole('button', { name: 'Masuk' }))
}

describe('Login admin', () => {
  it.each(['/admin', '/admin/kucing', '/admin/konten', '/admin/pesan', '/admin/pengaturan'])('meminta login di %s', async (path) => {
    const api = createMockApi({ latency: 0 })
    const getMessages = vi.spyOn(api, 'getMessages')
    renderApp(path, { api })
    expect(await heading('Masuk ke ruang admin')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Menu admin' })).not.toBeInTheDocument()
    expect(getMessages).not.toHaveBeenCalled()
  })

  it('kembali ke halaman yang dituju setelah login', async () => {
    const { user } = renderApp('/admin/kucing')
    await signIn(user)
    expect(await heading('Profil kucing')).toBeInTheDocument()
  })

  it('membuka Ringkasan jika login langsung', async () => {
    const { user } = renderApp('/admin/login')
    await signIn(user)
    expect(await heading('Halo, Tia! Ada 7 hal menunggu.')).toBeInTheDocument()
  })

  it('menolak kata sandi yang salah', async () => {
    const { user } = renderApp('/admin/login')
    await signIn(user, 'salah')
    expect(await screen.findByRole('alert')).toHaveTextContent('Email atau kata sandi salah.')
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeEnabled()
  })

  it('membedakan gangguan server dari kata sandi yang salah', async () => {
    const api = createMockApi({ latency: 0 })
    vi.spyOn(api, 'login').mockRejectedValue(new Error('offline'))
    const { user } = renderApp('/admin/login', { api })
    await signIn(user)
    expect(await screen.findByRole('alert')).toHaveTextContent('Login gagal. Coba lagi.')
  })

  it('bisa menampilkan kata sandi', async () => {
    const { user } = renderApp('/admin/login')
    const password = await screen.findByLabelText('Kata sandi')
    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Tampilkan kata sandi' }))
    expect(password).toHaveAttribute('type', 'text')
  })

  it('mengunci kembali halaman admin setelah keluar', async () => {
    const { user } = renderApp('/admin', { admin: true })
    await user.click(await screen.findByRole('button', { name: 'Keluar' }))
    expect(await heading('Masuk ke ruang admin')).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })
})
