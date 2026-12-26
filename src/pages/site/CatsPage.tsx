import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { CatFace } from '../../components/CatFace'
import { Icon } from '../../components/Icon'
import { Chip, Notice, SearchField, SelectField } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { ownCats } from '../../lib/care'
import { formatKg, formatMonth, formatShortDate, matches } from '../../lib/format'
import type { WeightEntry } from '../../types'

export function CatsPage() {
  const { settings, cats } = useSite()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [chartId, setChartId] = useState('mochi')

  const added = (location.state as { added?: string } | null)?.added
  const mine = ownCats(cats)
  const shown = mine.filter((cat) => matches(query, cat.name))
  const charted = mine.find((cat) => cat.id === chartId) ?? mine[0]

  return (
    <>
      <title>{`Cats · ${settings.siteName}`}</title>
      <section className="between page-top">
        <div className="page-intro">
          <Chip tone="blue">Cats</Chip>
          <h1>Kenalan sama geng meong.</h1>
          <p className="lead">Profil, berat badan, dan catatan kesehatan tiap kucing, semua dalam satu kartu yang gemas.</p>
          {added && <Notice>{`Profil ${added} terkirim. Kartunya muncul di sini setelah disetujui admin.`}</Notice>}
        </div>
        <SearchField label="Cari kucing" placeholder="Cari nama kucing…" value={query} onChange={setQuery} />
      </section>

      <section aria-label="Profil kucing" className="grid grid-profiles">
        {shown.map((cat) => {
          const weight = cat.weights.at(-1)
          return (
            <article key={cat.id} aria-label={cat.name} className={`card profile ${cat.coat === 'dark' ? 'tone-slate' : ''}`}>
              <div className={`portrait coat-${cat.coat}`}><CatFace coat={cat.coat} whiskers /></div>
              <div className="between"><h2>{cat.name}</h2><Chip tone="blue">{cat.sex}</Chip></div>
              <p>{[cat.breed, cat.age, cat.motto].filter(Boolean).join(' · ')}</p>
              <dl className="facts">
                <div><dt>Berat</dt><dd>{weight ? `${formatKg(weight.kg)} kg` : '—'}</dd></div>
                <div><dt>Vaksin</dt><dd>{cat.nextVaccineAt ? formatShortDate(cat.nextVaccineAt) : 'Lengkap'}</dd></div>
                <div><dt>Steril</dt><dd>{cat.sterilized ? 'Sudah' : 'Belum'}</dd></div>
              </dl>
              {cat.traits.length > 0 && <div className="cluster-sm">{cat.traits.map((trait) => <Chip key={trait}>{trait}</Chip>)}</div>}
            </article>
          )
        })}
        {shown.length === 0 && <p className="card empty">{query ? `Tidak ada kucing bernama “${query}”.` : 'Belum ada kucing yang tayang.'}</p>}
      </section>

      <section className="row-wrap">
        {charted && (
          <div className="card panel grow-3">
            <div className="between"><h2>Grafik berat · {charted.name}</h2>
              <SelectField aria-label="Pilih kucing untuk grafik" value={charted.id} onChange={(event) => setChartId(event.target.value)}>{mine.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</SelectField>
            </div>
            <WeightChart entries={charted.weights} />
          </div>
        )}
        <Link to="/cats/baru" className="card add-card">
          <span className="round"><Icon name="plus" size={32} /></span>
          <b className="display">Tambah anggota baru</b>
          <span>Daftarkan kucing baru, lalu tunggu persetujuan admin.</span>
        </Link>
      </section>
    </>
  )
}

function WeightChart({ entries }: { entries: WeightEntry[] }) {
  const weights = entries.map((entry) => entry.kg)
  const min = Math.min(...weights)
  const range = Math.max(...weights) - min || 1
  return (
    <ol className="chart" aria-label="Berat per bulan dalam kilogram">
      {entries.map((entry, index) => (
        <li key={entry.month} className={index === entries.length - 1 ? 'current' : undefined}>
          <span>{formatKg(entry.kg)}</span>
          <i style={{ height: 110 + ((entry.kg - min) / range) * 32 }} />
          <small>{formatMonth(entry.month)}</small>
        </li>
      ))}
    </ol>
  )
}
