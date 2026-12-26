import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Api } from '../services/api'
import type { Activity, Care, Cat, ContentItem, Message, Settings } from '../types'

interface SiteData {
  settings: Settings
  cats: Cat[]
  content: ContentItem[]
  care: Care
}

interface AdminData {
  messages: Message[]
  activities: Activity[]
}

interface DataValue {
  api: Api
  site: SiteData | null
  admin: AdminData | null
  failed: boolean
  reloadSite(): Promise<void>
  reloadAdmin(): Promise<void>
}

const DataContext = createContext<DataValue | null>(null)

export function DataProvider({ api, children }: { api: Api; children: ReactNode }) {
  const [site, setSite] = useState<SiteData | null>(null)
  const [admin, setAdmin] = useState<AdminData | null>(null)
  const [failed, setFailed] = useState(false)

  const reloadSite = useCallback(async () => {
    try {
      const [settings, cats, content, care] = await Promise.all([api.getSettings(), api.getCats(), api.getContent(), api.getCare()])
      setSite({ settings, cats, content, care })
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [api])

  const reloadAdmin = useCallback(async () => {
    try {
      const [messages, activities] = await Promise.all([api.getMessages(), api.getActivities()])
      setAdmin({ messages, activities })
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [api])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state baru diisi setelah data selesai dimuat
    void reloadSite()
  }, [reloadSite])

  const value = useMemo(() => ({ api, site, admin, failed, reloadSite, reloadAdmin }), [api, site, admin, failed, reloadSite, reloadAdmin])
  return <DataContext value={value}>{children}</DataContext>
}

export function useData(): DataValue {
  const value = use(DataContext)
  if (!value) throw new Error('useData harus dipakai di dalam DataProvider.')
  return value
}

/** Data website. Hanya dipakai di bawah layout yang sudah menunggu data selesai dimuat. */
export function useSite(): SiteData {
  const { site } = useData()
  if (!site) throw new Error('Data website belum dimuat.')
  return site
}

/** Data khusus admin. Hanya dipakai di bawah AdminLayout. */
export function useAdmin(): AdminData {
  const { admin } = useData()
  if (!admin) throw new Error('Data admin belum dimuat.')
  return admin
}
