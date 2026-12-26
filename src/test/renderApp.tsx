import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { App } from '../App'
import { SESSION_KEY } from '../context/AuthContext'
import { DEMO_ADMIN } from '../data/seed'
import type { Api } from '../services/api'
import { createMockApi } from '../services/mockApi'

interface Options {
  /** Langsung masuk sebagai admin tanpa lewat form login. */
  admin?: boolean
  api?: Api
}

/** Merender seluruh aplikasi pada alamat tertentu dengan data dummy yang masih baru. */
export function renderApp(path: string, { admin = false, api = createMockApi({ latency: 0 }) }: Options = {}) {
  if (admin) sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: 'test', name: DEMO_ADMIN.name, role: DEMO_ADMIN.role }))
  const user = userEvent.setup()
  const view = render(<MemoryRouter initialEntries={[path]}><App api={api} /></MemoryRouter>)
  return { user, api, ...view }
}

export const heading = (name: string | RegExp) => screen.findByRole('heading', { name })
export const card = (name: string) => within(screen.getByRole('article', { name }))
