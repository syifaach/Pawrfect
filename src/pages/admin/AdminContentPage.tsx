import { useState } from 'react'
import { AdminHeader } from '../../components/AdminLayout'
import { Chip, FilterTabs, Notice, SelectField, Switch } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { useAction } from '../../lib/useAction'
import type { ContentCategory, ContentInput, ContentItem } from '../../types'

const CATEGORIES: ContentCategory[] = ['Tips makan', 'Panduan pasir', 'Tanya jawab']
type Filter = 'Semua' | ContentCategory | 'Draf'
const FILTERS: Filter[] = ['Semua', ...CATEGORIES, 'Draf']

function isIn(item: ContentItem, filter: Filter): boolean {
  if (filter === 'Semua') return true
  return filter === 'Draf' ? !item.published : item.category === filter
}

export function AdminContentPage() {
  const { content } = useSite()
  const { run, busy, notice, setNotice } = useAction('admin')
  const [filter, setFilter] = useState<Filter>('Semua')
  const [selectedId, setSelectedId] = useState<string>()
  // Editan yang belum disimpan tetap ada saat berpindah konten.
  const [edits, setEdits] = useState<Record<string, ContentInput>>({})
  const [confirming, setConfirming] = useState(false)

  const shown = content.filter((item) => isIn(item, filter))
  const selected = shown.find((item) => item.id === selectedId) ?? shown[0]
  const draft = selected && (edits[selected.id] ?? selected)

  function select(id: string | undefined) {
    setSelectedId(id)
    setConfirming(false)
    setNotice('')
  }

  function edit(change: Partial<ContentInput>) {
    if (!selected || !draft) return
    const { category, title, body, published } = draft
    setEdits({ ...edits, [selected.id]: { category, title, body, published, ...change } })
    setConfirming(false)
    setNotice('')
  }

  function forget(id: string) {
    setEdits((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)))
  }

  async function add() {
    let id: string | undefined
    if (await run(async (api) => { id = (await api.createContent()).id }, 'Draf baru dibuat. Isi judulnya.')) {
      setFilter('Semua')
      setSelectedId(id)
      setConfirming(false)
    }
  }

  async function save() {
    if (!selected || !draft) return
    const input: ContentInput = { category: draft.category, title: draft.title.trim(), body: draft.body.trim(), published: draft.published }
    if (!input.title) return setNotice('Isi judul dulu sebelum menyimpan.')
    if (input.published && !input.body) return setNotice('Isi konten dulu sebelum menayangkan.')
    if (await run((api) => api.updateContent(selected.id, input), `“${input.title}” tersimpan.`)) {
      forget(selected.id)
      setSelectedId(selected.id)
      if (!isIn({ ...selected, ...input }, filter)) setFilter('Semua')
    }
  }

  async function remove() {
    if (!selected) return
    if (!confirming) return setConfirming(true)
    if (await run((api) => api.deleteContent(selected.id), 'Konten dihapus.')) {
      forget(selected.id)
      setSelectedId(undefined)
      setConfirming(false)
    }
  }

  return (
    <>
      <AdminHeader title="Konten website" action={<button type="button" className="btn btn-dark" disabled={busy} onClick={() => void add()}>+ Tambah konten</button>}>
        Tips makan, panduan pasir, dan tanya jawab yang dibaca pengunjung.
      </AdminHeader>
      <div className="between">
        <FilterTabs label="Filter kategori konten" options={FILTERS.map((value) => ({ value, label: value, count: content.filter((item) => isIn(item, value)).length }))} value={filter} onChange={(value: Filter) => { setFilter(value); select(undefined) }} />
        <Notice>{notice}</Notice>
      </div>
      <section className="row-wrap align-start">
        <ul className="card picker" aria-label="Daftar konten">
          {shown.map((item) => (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === selected?.id} onClick={() => select(item.id)}>
                <span className="between"><b>{(edits[item.id] ?? item).title || 'Tanpa judul'}</b>{!item.published && <Chip tone="wait">Draf</Chip>}</span>
                <small>{item.category}{edits[item.id] && ' · belum disimpan'}</small>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="empty">Belum ada konten di sini.</li>}
        </ul>
        {selected && draft && (
          <div className="editor">
            <form className="card" onSubmit={(event) => { event.preventDefault(); void save() }}>
              <h2>Edit konten</h2>
              <label className="field">Judul<input className="input" value={draft.title} placeholder="Tulis judul yang singkat" onChange={(event) => edit({ title: event.target.value })} /></label>
              <div className="field"><span>Kategori</span><SelectField aria-label="Kategori" value={draft.category} onChange={(event) => edit({ category: CATEGORIES.find((name) => name === event.target.value) ?? 'Tips makan' })}>{CATEGORIES.map((name) => <option key={name}>{name}</option>)}</SelectField></div>
              <label className="field">Isi<textarea className="input" rows={5} value={draft.body} placeholder="Tulis isi konten di sini" onChange={(event) => edit({ body: event.target.value })} /></label>
              <div className="between"><span><b>Tayangkan di website</b><small>{draft.published ? 'Pengunjung bisa membacanya setelah disimpan.' : 'Draf, hanya admin yang melihat.'}</small></span><Switch label="Tayangkan di website" checked={draft.published} onChange={(published) => edit({ published })} /></div>
              <div className="cluster"><button type="submit" className="btn btn-dark" disabled={busy}>Simpan perubahan</button><button type="button" className="btn" disabled={busy} onClick={() => void remove()}>{confirming ? 'Yakin hapus?' : 'Hapus'}</button></div>
            </form>
            <div className="stack"><h2>Tampilan di website</h2><article className="card tip tone-blue" aria-label="Pratinjau"><h3>{draft.title || 'Tanpa judul'}</h3><p>{draft.body || 'Isi konten akan muncul di sini.'}</p></article></div>
          </div>
        )}
      </section>
    </>
  )
}
