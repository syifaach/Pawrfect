import { Chip, Meter, Notice } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { CLEAN_THRESHOLD, ownCats, publishedContent } from '../../lib/care'
import { daysSince, formatDaysAgo, formatWhen } from '../../lib/format'
import { useAction } from '../../lib/useAction'

const SAND_TONES = ['tone-blue', '', 'tone-grey', 'tone-dark']

export function LitterPage() {
  const { settings, cats, care, content } = useSite()
  const { run, busy, notice } = useAction()
  const now = new Date()
  const catCount = ownCats(cats).length
  const events = care.litterEvents.filter((event) => daysSince(event.at, now) < 7).slice(0, 5)

  return (
    <>
      <title>{`Pasir · ${settings.siteName}`}</title>
      <section className="card hero tone-grey">
        <div className="hero-copy">
          <Chip>Litter box / Pasir</Chip>
          <h1>Pasir bersih, kucing happy.</h1>
          <p className="lead">Catat kapan pasir diserok, kapan dikuras total, dan pilih jenis pasir yang paling cocok untuk geng meong.</p>
        </div>
        <svg className="litter-art" viewBox="0 0 280 190" fill="none" stroke="#23262F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Ilustrasi kucing mengintip dari litter box">
          <path d="M92 92 98 44l30 20h24l30-20 6 48" fill="#FFFFFF" /><path d="M106 58l3 18 12-9z" fill="#CFE2F8" /><path d="M174 58l-3 18-12-9z" fill="#CFE2F8" /><circle cx="120" cy="86" r="5" fill="#23262F" /><circle cx="160" cy="86" r="5" fill="#23262F" /><path d="M98 86H70M98 94l-26 6M182 86h28M182 94l26 6" /><path d="M30 104h220l-18 72H48Z" fill="#CFE2F8" /><path d="M22 96h236v14H22Z" fill="#23262F" /><circle cx="90" cy="140" r="5" fill="#FFFFFF" /><circle cx="140" cy="150" r="5" fill="#FFFFFF" /><circle cx="190" cy="138" r="5" fill="#FFFFFF" />
        </svg>
      </section>

      <section className="stack">
        <div className="between"><h2 className="section-title">Litter box kamu</h2>{notice ? <Notice>{notice}</Notice> : <small>Klik tombol saat selesai menyerok</small>}</div>
        <div className="grid grid-boxes">
          {care.boxes.map((box) => {
            const clean = box.cleanliness >= CLEAN_THRESHOLD
            return (
              <article key={box.id} className="card box-card" aria-label={box.name}>
                <div className="between"><div><h3>{box.name}</h3><small>Dipakai {box.usedBy}</small></div><Chip tone={clean ? 'blue' : 'dark'}>{clean ? 'Bersih' : 'Perlu diserok'}</Chip></div>
                <dl className="facts">
                  <div><dt>Diserok</dt><dd>{formatWhen(box.scoopedAt, now)}</dd></div>
                  <div><dt>Kuras total</dt><dd>{formatDaysAgo(box.deepCleanedAt, now)}</dd></div>
                  <div><dt>Pasir</dt><dd>{box.sand}</dd></div>
                </dl>
                <div className="stack-xs"><div className="between small"><b>Tingkat kebersihan</b><b>{box.cleanliness}%</b></div><Meter label={`Kebersihan ${box.name}`} percent={box.cleanliness} low={!clean} outlined /></div>
                <button type="button" className="btn btn-dark" disabled={busy} onClick={() => void run((api) => api.scoopBox(box.id), `${box.name} ditandai bersih.`)}>Tandai sudah diserok</button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="row-wrap">
        <div className="card panel grow-3">
          <h2>Riwayat minggu ini</h2>
          <ul className="timeline">{events.map((event) => <li key={event.id} className={event.kind}><b>{event.text}</b><small>{formatWhen(event.at, now)}</small></li>)}</ul>
        </div>
        <div className="card panel grow-2 tone-slate">
          <span className="eyebrow">Aturan praktis</span>
          <h2>Satu box per kucing, plus satu.</h2>
          <p>Dengan {catCount} kucing, idealnya ada {catCount + 1} litter box. Serok minimal sekali sehari dan letakkan jauh dari tempat makan.</p>
        </div>
      </section>

      <section className="stack">
        <h2 className="section-title">Kenalan sama jenis pasir</h2>
        <div className="grid grid-stats">
          {publishedContent(content, 'Panduan pasir').map((sand, index) => (
            <article key={sand.id} className={`card tip ${SAND_TONES[index % SAND_TONES.length]}`}>
              <h3>{sand.title}</h3><p>{sand.body}</p>
              {sand.tags.length > 0 && <div className="cluster-sm push-down">{sand.tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}</div>}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
