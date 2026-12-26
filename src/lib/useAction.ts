import { useCallback, useState } from 'react'
import { useData } from '../context/DataContext'
import type { Api } from '../services/api'

/**
 * Menjalankan perubahan data, memuat ulang yang terdampak, lalu menampilkan pesan hasilnya.
 * `run` mengembalikan `true` jika berhasil.
 */
export function useAction(scope: 'site' | 'admin' = 'site') {
  const { api, reloadSite, reloadAdmin } = useData()
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const run = useCallback(async (change: (api: Api) => Promise<unknown>, message = ''): Promise<boolean> => {
    setBusy(true)
    try {
      await change(api)
      await Promise.all(scope === 'admin' ? [reloadSite(), reloadAdmin()] : [reloadSite()])
      setNotice(message)
      return true
    } catch {
      setNotice('Perubahan gagal disimpan. Coba lagi.')
      return false
    } finally {
      setBusy(false)
    }
  }, [api, reloadAdmin, reloadSite, scope])

  return { run, busy, notice, setNotice }
}
