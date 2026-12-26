import { Link } from 'react-router'
import { AdminHeader } from '../../components/AdminLayout'
import { Icon, type IconName } from '../../components/Icon'
import { useAuth } from '../../context/AuthContext'
import { useAdmin, useSite } from '../../context/DataContext'
import { daysSince, formatLongDate, formatTime, formatWhen, joinNames } from '../../lib/format'

interface Task {
  icon: IconName
  count: number
  title: string
  detail: string
  to: string
  action: string
}

export function AdminSummaryPage() {
  const { session } = useAuth()
  const { settings, cats, content } = useSite()
  const { messages, activities } = useAdmin()

  const unread = messages.filter((message) => message.status === 'new')
  const review = cats.filter((cat) => cat.status === 'review')
  const drafts = content.filter((item) => !item.published)
  const total = unread.length + review.length + drafts.length

  const tasks: Task[] = [
    { icon: 'mail', count: unread.length, title: `${unread.length} pesan belum dibaca`, detail: `Terbaru dari ${unread[0]?.name}: ${unread[0]?.subject}`, to: '/admin/pesan', action: 'Baca pesan' },
    { icon: 'cat', count: review.length, title: `${review.length} profil kucing baru`, detail: `${joinNames(review.map((cat) => cat.name))} menunggu persetujuan sebelum tayang.`, to: '/admin/kucing', action: 'Tinjau' },
    { icon: 'doc', count: drafts.length, title: `${drafts.length} konten masih draf`, detail: joinNames(drafts.map((item) => `“${item.title || 'Tanpa judul'}”`)), to: '/admin/konten', action: 'Lanjutkan' },
  ].filter((task): task is Task => task.count > 0)

  const status = settings.maintenance ? 'Website sedang dalam mode perawatan.' : 'Website sedang tayang dan bisa dibuka semua orang.'

  return (
    <>
      <AdminHeader title={`Halo, ${session?.name.split(' ')[0]}! ${total ? `Ada ${total} hal menunggu.` : 'Semua beres.'}`} action={<Link className="btn btn-dark" to="/admin/konten">Kelola konten</Link>}>
        {`${formatLongDate(new Date())}. ${status}`}
      </AdminHeader>
      <section aria-label="Angka utama" className="grid grid-stats">
        <Link to="/admin/kucing" className="card stat tone-blue"><b>Profil kucing</b><strong>{cats.length}</strong><span>{review.length} perlu ditinjau</span></Link>
        <Link to="/admin/konten" className="card stat tone-grey"><b>Konten</b><strong>{content.length}</strong><span>{drafts.length} masih draf</span></Link>
        <Link to="/admin/pesan" className="card stat"><b>Pesan baru</b><strong>{unread.length}</strong><span>dari form Sapa kami</span></Link>
      </section>
      <section className="row-wrap">
        <div className="card panel grow-3">
          <h2>Perlu ditangani</h2>
          {tasks.length === 0 && <p>Tidak ada yang menunggu. Waktunya main sama kucing.</p>}
          <ul className="tasks">
            {tasks.map((task) => (
              <li key={task.to}>
                <span className="icon-tile tile-blue"><Icon name={task.icon} /></span>
                <span><b>{task.title}</b><small>{task.detail}</small></span>
                <Link className="btn" to={task.to}>{task.action}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="card panel grow-2 tone-slate">
          <h2>Aktivitas terakhir</h2>
          <ul className="activity">
            {activities.slice(0, 5).map((item) => <li key={item.id}><span>{daysSince(item.at) === 0 ? formatTime(item.at) : formatWhen(item.at)}</span><span>{item.text}</span></li>)}
          </ul>
        </div>
      </section>
    </>
  )
}
