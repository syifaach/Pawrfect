import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react'
import type { Api } from '../services/api'
import type { AdminSession, Credentials } from '../types'

export const SESSION_KEY = 'meowtopia:admin'

interface AuthValue {
  session: AdminSession | null
  login(credentials: Credentials): Promise<void>
  logout(): void
}

const AuthContext = createContext<AuthValue | null>(null)

function restoreSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as AdminSession) : null
  } catch {
    return null
  }
}

/**
 * Sesi admin disimpan di sessionStorage, jadi berakhir saat tab ditutup.
 * Ini hanya menjaga tampilan. Backend tetap harus memeriksa hak akses di setiap permintaan.
 */
export function AuthProvider({ api, children }: { api: Api; children: ReactNode }) {
  const [session, setSession] = useState(restoreSession)

  const login = useCallback(async (credentials: Credentials) => {
    const next = await api.login(credentials)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
    setSession(next)
  }, [api])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const value = use(AuthContext)
  if (!value) throw new Error('useAuth harus dipakai di dalam AuthProvider.')
  return value
}
