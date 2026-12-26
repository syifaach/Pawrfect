import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useSite } from '../context/DataContext'
import { SITE_PAGES } from '../lib/labels'
import { CatFace } from './CatFace'
import { Logo } from './Icon'
import { FullMessage } from './ui'

export function SiteLayout() {
  const { settings } = useSite()
  const { pathname } = useLocation()

  if (settings.maintenance) {
    return (
      <FullMessage title="Kami sedang bersih-bersih, sebentar ya.">
        <title>{`Perawatan · ${settings.siteName}`}</title>
        <CatFace coat="white" whiskers />
        <p>{settings.siteName} sedang diperbaiki. Coba buka lagi nanti.</p>
      </FullMessage>
    )
  }

  const isHidden = (id: string) => settings.hiddenPages.some((page) => page === id)
  const current = SITE_PAGES.find((page) => (page.path === '/' ? pathname === '/' : pathname.startsWith(page.path)))
  const blocked = current && isHidden(current.id)

  return (
    <div className="site">
      <header className="site-header">
        <Link to="/" className="brand"><Logo /><span>{settings.siteName}</span></Link>
        <nav aria-label="Menu utama">
          {SITE_PAGES.filter((page) => !isHidden(page.id)).map((page) => (
            <NavLink key={page.id} to={page.path} end={page.path === '/'}>{page.label}</NavLink>
          ))}
        </nav>
        {!isHidden('cats') && <Link className="btn btn-dark" to="/cats/baru">+ Tambah Kucing</Link>}
      </header>
      {blocked ? (
        <main className="card empty">
          <title>{settings.siteName}</title>
          <h1>Halaman ini sedang disembunyikan.</h1>
          <Link className="btn" to="/">Kembali ke Dashboard</Link>
        </main>
      ) : <main className="stack-lg"><Outlet /></main>}
      <footer className="site-footer">
        <span className="display">{settings.siteName}</span>
        <span>Dibuat dengan sayang untuk semua kucing di rumah.</span>
      </footer>
    </div>
  )
}
