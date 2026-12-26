import { Link, Route, Routes } from 'react-router'
import { RequireAdmin } from './components/AdminLayout'
import { SiteLayout } from './components/SiteLayout'
import { FullMessage } from './components/ui'
import { AuthProvider } from './context/AuthContext'
import { DataProvider, useData } from './context/DataContext'
import { AdminCatsPage } from './pages/admin/AdminCatsPage'
import { AdminContentPage } from './pages/admin/AdminContentPage'
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'
import { AdminSummaryPage } from './pages/admin/AdminSummaryPage'
import { LoginPage } from './pages/admin/LoginPage'
import { AboutPage } from './pages/site/AboutPage'
import { CatsPage } from './pages/site/CatsPage'
import { DashboardPage } from './pages/site/DashboardPage'
import { FoodPage } from './pages/site/FoodPage'
import { LitterPage } from './pages/site/LitterPage'
import { NewCatPage } from './pages/site/NewCatPage'
import type { Api } from './services/api'

/** Butuh Router di atasnya, supaya test bisa memakai MemoryRouter. */
export function App({ api }: { api: Api }) {
  return (
    <AuthProvider api={api}>
      <DataProvider api={api}>
        <AppRoutes />
      </DataProvider>
    </AuthProvider>
  )
}

function AppRoutes() {
  const { site, failed, reloadSite } = useData()

  if (!site) {
    return failed
      ? <FullMessage title="Data gagal dimuat."><button type="button" className="btn btn-dark" onClick={() => void reloadSite()}>Coba lagi</button></FullMessage>
      : <FullMessage title="Memuat…"><p role="status">Memanggil para kucing.</p></FullMessage>
  }

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="food" element={<FoodPage />} />
        <Route path="pasir" element={<LitterPage />} />
        <Route path="cats" element={<CatsPage />} />
        <Route path="cats/baru" element={<NewCatPage />} />
        <Route path="about" element={<AboutPage />} />
      </Route>
      <Route path="admin/login" element={<LoginPage />} />
      <Route path="admin" element={<RequireAdmin />}>
        <Route index element={<AdminSummaryPage />} />
        <Route path="kucing" element={<AdminCatsPage />} />
        <Route path="konten" element={<AdminContentPage />} />
        <Route path="pesan" element={<AdminMessagesPage />} />
        <Route path="pengaturan" element={<AdminSettingsPage />} />
      </Route>
      <Route path="*" element={<FullMessage title="Halaman tidak ditemukan."><title>Tidak ditemukan · Pawrfect</title><Link className="btn btn-dark" to="/">Kembali ke Dashboard</Link></FullMessage>} />
    </Routes>
  )
}
