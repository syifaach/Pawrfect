import { useState } from 'react'
import { AdminHeader } from '../../components/AdminLayout'
import { CatFace } from '../../components/CatFace'
import { Chip, FilterTabs, Notice, SearchField } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { matches } from '../../lib/format'
import { CAT_STATUS } from '../../lib/labels'
import { useAction } from '../../lib/useAction'
import type { Cat, CatStatus } from '../../types'

type Filter = 'all' | CatStatus

export function AdminCatsPage() {
  const { cats } = useSite()
  const { run, busy, notice } = useAction('admin')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const shown = cats.filter((cat) => (filter === 'all' || cat.status === filter) && matches(query, cat.name, cat.owner))
  const options = [
    { value: 'all' as Filter, label: 'Semua', count: cats.length },
    ...(['review', 'live', 'hidden'] as const).map((value) => ({ value, label: CAT_STATUS[value].label, count: cats.filter((cat) => cat.status === value).length })),
  ]

  function advance(cat: Cat) {
    const { next } = CAT_STATUS[cat.status]
    void run((api) => api.setCatStatus(cat.id, next), next === 'live' ? `Profil ${cat.name} sudah tayang di website.` : `Profil ${cat.name} disembunyikan dari website.`)
  }

  return (
    <>
      <AdminHeader title="Profil kucing" action={<SearchField label="Cari profil kucing" placeholder="Cari kucing atau pemilik" value={query} onChange={setQuery} />}>
        Setujui profil baru supaya tampil di website, atau sembunyikan yang tidak pantas.
      </AdminHeader>
      <div className="between"><FilterTabs<Filter> label="Filter status profil" options={options} value={filter} onChange={setFilter} /><Notice>{notice}</Notice></div>
      <section aria-label="Daftar profil kucing" className="grid grid-cats">
        {shown.map((cat) => {
          const status = CAT_STATUS[cat.status]
          return (
            <article key={cat.id} aria-label={cat.name} className="card cat-card">
              <div className={`portrait coat-${cat.coat}`}><CatFace coat={cat.coat} /></div>
              <div className="between"><h2>{cat.name}</h2><Chip tone={status.tone}>{status.label}</Chip></div>
              <p>{cat.breed} · {cat.age}<br />Milik {cat.owner}</p>
              <button type="button" className={cat.status === 'review' ? 'btn btn-dark' : 'btn'} disabled={busy} aria-label={`${status.action} profil ${cat.name}`} onClick={() => advance(cat)}>{status.action}</button>
            </article>
          )
        })}
      </section>
      {shown.length === 0 && <p className="card empty">Tidak ada profil yang cocok dengan pilihan ini.</p>}
    </>
  )
}
