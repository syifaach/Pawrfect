import { useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useData, useSite } from '../context/DataContext'
import { Icon, Logo, type IconName } from './Icon'
import { FullMessage } from './ui'

const MENU: { to: string; label: string; icon: IconName }[] = [
  { to: '/admin', label: 'Ringkasan', icon: 'home' },
  { to: '/admin/kucing', label: 'Kucing', icon: 'cat' },
  { to: '/admin/konten', label: 'Konten', icon: 'doc' },
  { to: '/admin/pesan', label: 'Pesan', icon: 'mail' },
  { to: '/admin/pengaturan', label: 'Pengaturan', icon: 'sliders' },
]

/** Menahan semua halaman admin sampai pengguna login, lalu mengembalikannya ke halaman yang dituju. */
export function RequireAdmin() {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <AdminLayout />
}

function AdminLayout() {
  const { session, logout } = useAuth()
  const { settings } = useSite()
  const { admin, failed, reloadAdmin } = useData()

  useEffect(() => {
     
    void reloadAdmin()
  }, [reloadAdmin])

  if (!admin) {
    return failed
      ? <FullMessage title="Data gagal dimuat."><button type="button" className="btn btn-dark" onClick={() => void reloadAdmin()}>Coba lagi</button></FullMessage>
      : <FullMessage title="Memuat…"><p role="status">Menyiapkan ruang admin.</p></FullMessage>
  }

  const unread = admin.messages.filter((message) => message.status === 'new').length
  const initials = session?.name.split(' ').map((word) => word[0]).join('').slice(0, 2)

  return (
    <div className="admin">
      <aside className="sidebar">
        <Link to="/admin" className="brand"><Logo /><span>{settings.siteName}<small>Ruang admin</small></span></Link>
        <nav aria-label="Menu admin">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/admin'}>
              <Icon name={item.icon} /><span>{item.label}</span>
              {item.to === '/admin/pesan' && unread > 0 && <span className="badge" aria-label={`${unread} belum dibaca`}>{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <Link className="btn" to="/"><Icon name="external" size={18} />Lihat website</Link>
          <button type="button" className="btn btn-ghost" onClick={logout}><Icon name="logout" size={18} />Keluar</button>
          <div className="account"><span aria-hidden="true">{initials}</span><p><b>{session?.name}</b><small>{session?.role}</small></p></div>
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  )
}

export function AdminHeader({ title, children, action }: { title: string; children: string; action?: React.ReactNode }) {
  return (
    <header className="admin-header">
      <title>{`${title} · Admin Pawrfect`}</title>
      <div><h1>{title}</h1><p>{children}</p></div>
      {action}
    </header>
  )
}
