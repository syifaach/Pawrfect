import { Link } from 'react-router'
import { CatFace } from '../../components/CatFace'
import { Icon } from '../../components/Icon'
import { Chip, Meter } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { CLEAN_THRESHOLD, nextDeepClean, ownCats, upcomingReminders } from '../../lib/care'
import { dateKey, daysSince, formatDaysAgo, formatLongDate, formatShortDate, formatTime, formatWeekday, formatWhen, joinNames } from '../../lib/format'

export function DashboardPage() {
  const { settings, cats, care } = useSite()
  const now = new Date()
  const today = dateKey(now)
  const mine = ownCats(cats)
  const [next, ...later] = upcomingReminders(care.reminders, now)
  const staple = care.stock.find((item) => item.type === 'Kering' && item.daysLeft !== undefined)
  const lastDeepClean = care.boxes.map((box) => box.deepCleanedAt).sort().at(-1)
  const nextClean = nextDeepClean(care.boxes, now)
  const waterFresh = daysSince(care.waterChangedAt, now) === 0
  const show = (page: string) => !settings.hiddenPages.some((hidden) => hidden === page)

  return (
    <>
      <title>{`Dashboard · ${settings.siteName}`}</title>
      <section className="row-wrap">
        <div className="card hero tone-blue">
          <div className="hero-copy">
            <Chip>{formatLongDate(now)}</Chip>
            <h1>Halo, Pawrents! Selamat datang di {settings.siteName}!</h1>
            <p className="lead">{settings.tagline}</p>
            <div className="cluster">
              {show('food') && <Link className="btn btn-dark" to="/food">Catat makan</Link>}
              {show('litter') && <Link className="btn" to="/pasir">Cek pasir</Link>}
            </div>
          </div>
          <div className="hero-cat"><CatFace coat="white" whiskers label="Ilustrasi kepala kucing tersenyum" /></div>
        </div>
        <div className="card tone-slate reminder">
          <div className="between"><span className="eyebrow">Pengingat berikutnya</span><Icon name="bell" size={26} /></div>
          {next ? (
            <>
              <h2>{next.title}</h2>
              <p>{formatLongDate(new Date(next.at))} · {formatTime(next.at)}{next.detail && ` ${next.detail}`}.</p>
              <ul>{later.slice(0, 2).map((item) => <li key={item.id}>{item.title} · {formatShortDate(item.at)}</li>)}</ul>
            </>
          ) : <h2>Belum ada pengingat.</h2>}
        </div>
      </section>

      <section aria-label="Ringkasan" className="grid grid-stats">
        <div className="card stat"><b>Kucing di rumah</b><strong>{mine.length}</strong><span>{joinNames(mine.map((cat) => cat.name)) || 'Belum ada kucing'}</span></div>
        {staple && <div className="card stat tone-ice"><b>Stok makanan</b><strong>{staple.daysLeft} hari</strong><Meter label="Sisa stok makanan" percent={staple.percent} outlined /></div>}
        {lastDeepClean && <div className="card stat"><b>Pasir terakhir diganti</b><strong>{formatDaysAgo(lastDeepClean, now).replace(' lalu', '')}</strong>{nextClean && <span>Jadwal berikut: {dateKey(nextClean) === today ? 'hari ini' : formatWeekday(nextClean)}</span>}</div>}
        <div className="card stat tone-dark"><b>Air minum</b><strong>{waterFresh ? 'Segar' : 'Perlu diganti'}</strong><span>Terakhir diganti: {formatWhen(care.waterChangedAt, now)}</span></div>
      </section>

      <section className="row-wrap">
        <div className="card panel grow-3">
          <div className="between"><h2>Jadwal makan hari ini</h2>{show('food') && <Link to="/food">Lihat semua</Link>}</div>
          <ul className="meals">
            {care.meals.map((meal) => {
              const done = meal.doneOn === today
              return (
                <li key={meal.id} className={done ? 'done' : undefined}>
                  <span className="display">{meal.time.replace(':', '.')}</span>
                  <span><b>{meal.name}</b> · {meal.menu}</span>
                  <Chip tone={done ? 'dark' : 'plain'}>{done ? 'Selesai' : 'Nanti'}</Chip>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="card panel grow-2 tone-mist">
          <div className="between"><h2>Status litter box</h2>{show('litter') && <Link to="/pasir">Detail</Link>}</div>
          {care.boxes.map((box) => {
            const clean = box.cleanliness >= CLEAN_THRESHOLD
            return (
              <div key={box.id} className="mini-box">
                <div className="between"><b>{box.name}</b><b>{clean ? 'Bersih' : 'Perlu diserok'}</b></div>
                <Meter label={`Kebersihan ${box.name}`} percent={box.cleanliness} low={!clean} />
              </div>
            )
          })}
        </div>
      </section>

      {show('cats') && (
        <section className="stack">
          <div className="between"><h2 className="section-title">Geng meong</h2><Link to="/cats">Semua kucing</Link></div>
          <div className="grid grid-cats">
            {mine.map((cat) => (
              <Link key={cat.id} to="/cats" className="card gang-card">
                <span className={`thumb coat-${cat.coat}`}><CatFace coat={cat.coat} /></span>
                <span><b className="display">{cat.name}</b><small>{cat.breed} · {cat.age}</small></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
