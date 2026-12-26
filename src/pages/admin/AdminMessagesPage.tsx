import { useState } from 'react'
import { AdminHeader } from '../../components/AdminLayout'
import { FilterTabs, Notice } from '../../components/ui'
import { useAdmin } from '../../context/DataContext'
import { formatWhen } from '../../lib/format'
import { useAction } from '../../lib/useAction'
import type { Message } from '../../types'

type Filter = 'all' | 'new' | 'open' | 'replied'
const FILTERS: { value: Filter; label: string; test(message: Message): boolean }[] = [
  { value: 'all', label: 'Semua', test: () => true },
  { value: 'new', label: 'Belum dibaca', test: (message) => message.status === 'new' },
  { value: 'open', label: 'Belum dibalas', test: (message) => message.status !== 'replied' },
  { value: 'replied', label: 'Dibalas', test: (message) => message.status === 'replied' },
]

export function AdminMessagesPage() {
  const { messages } = useAdmin()
  const { run, busy, notice, setNotice } = useAction('admin')
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedId, setSelectedId] = useState(() => messages.find((message) => message.status !== 'new')?.id)
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const test = FILTERS.find((item) => item.value === filter)?.test ?? (() => true)
  const shown = messages.filter(test)
  const selected = messages.find((message) => message.id === selectedId)
  const draft = selected ? drafts[selected.id] ?? '' : ''

  function open(message: Message) {
    setSelectedId(message.id)
    setNotice('')
    if (message.status === 'new') void run((api) => api.markMessage(message.id, 'read'))
  }

  function send(message: Message) {
    const reply = draft.trim()
    if (!reply) return setNotice('Tulis balasan dulu sebelum mengirim.')
    void run((api) => api.replyMessage(message.id, reply), `Balasan untuk ${message.name} tersimpan.`)
  }

  return (
    <>
      <AdminHeader title="Pesan masuk">Kiriman pengunjung dari form “Sapa kami” di halaman About.</AdminHeader>
      <div className="between">
        <FilterTabs<Filter> label="Filter pesan" options={FILTERS.map(({ value, label, test: match }) => ({ value, label, count: messages.filter(match).length }))} value={filter} onChange={setFilter} />
        <Notice>{notice}</Notice>
      </div>
      <section className="row-wrap align-start">
        <ul className="card picker" aria-label="Daftar pesan">
          {shown.map((message) => (
            <li key={message.id}>
              <button type="button" className={message.status === 'new' ? 'unread' : undefined} aria-pressed={message.id === selectedId} onClick={() => open(message)}>
                <span className="between"><span>{message.status === 'new' && <i role="img" aria-label="Belum dibaca" />}{message.name}</span><time dateTime={message.sentAt}>{formatWhen(message.sentAt)}</time></span>
                <small>{message.subject}</small>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="empty">Tidak ada pesan di sini.</li>}
        </ul>
        {selected ? (
          <article className="card letter" aria-label="Isi pesan">
            <div><h2>{selected.subject}</h2><small>{selected.name} · {selected.email} · {formatWhen(selected.sentAt)}</small></div>
            <p>{selected.body}</p>
            {selected.status === 'replied' ? <div className="reply"><b>Balasan dari tim Pawrfect</b><p>{selected.reply}</p></div> : (
              <>
                <label className="field">Balasan<textarea className="input" rows={6} placeholder="Tulis balasan yang ramah" value={draft} onChange={(event) => { setDrafts({ ...drafts, [selected.id]: event.target.value }); setNotice('') }} /></label>
                <div className="cluster">
                  <button type="button" className="btn btn-dark" disabled={busy} onClick={() => send(selected)}>Kirim balasan</button>
                  <button type="button" className="btn" disabled={busy} onClick={() => void run((api) => api.markMessage(selected.id, 'new'), 'Ditandai belum dibaca.')}>Tandai belum dibaca</button>
                </div>
              </>
            )}
          </article>
        ) : <p className="card letter empty">Pilih pesan untuk membacanya.</p>}
      </section>
    </>
  )
}
