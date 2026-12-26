import { useState, type FormEvent } from 'react'
import { CatFace } from '../../components/CatFace'
import { Icon, type IconName } from '../../components/Icon'
import { Chip, Notice } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { publishedContent } from '../../lib/care'
import { useAction } from '../../lib/useAction'

const VALUES: { icon: IconName; tone: string; title: string; text: string }[] = [
  { icon: 'heart', tone: '', title: 'Penuh kasih', text: 'Setiap fitur dirancang dari kebutuhan sehari-hari merawat kucing di rumah.' },
  { icon: 'calendar', tone: 'tone-grey', title: 'Rutin tanpa ribet', text: 'Pengingat makan, pasir, dan vaksin supaya tidak ada yang terlewat.' },
  { icon: 'people', tone: 'tone-blue', title: 'Komunitas hangat', text: 'Berbagi tips dan cerita lucu dengan sesama pawrents.' },
]

export function AboutPage() {
  const { settings, content } = useSite()
  const { run, busy, notice, setNotice } = useAction()
  const faqs = publishedContent(content, 'Tanya jawab')
  const [openId, setOpenId] = useState<string | undefined>(faqs[0]?.id)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    if (!text('body')) return setNotice('Tulis pesannya dulu, ya.')
    if (await run((api) => api.sendMessage({ name: text('name'), email: text('email'), body: text('body') }), 'Pesan terkirim. Terima kasih!')) form.reset()
  }

  return (
    <>
      <title>{`About · ${settings.siteName}`}</title>
      <section className="row-wrap">
        <div className="card about-hero tone-dark">
          <Chip tone="blue">Tentang kami</Chip>
          <h1>Dibuat oleh pecinta kucing, untuk pecinta kucing.</h1>
          <p className="lead">{settings.siteName} lahir dari catatan kecil di kulkas: kapan si kucing terakhir makan, kapan pasir diganti, kapan jadwal vaksin. Sekarang semuanya rapi dalam satu tempat yang menyenangkan.</p>
        </div>
        <div className="card team-photo tone-blue" aria-hidden="true"><CatFace coat="dark" /><CatFace coat="white" /><CatFace coat="grey" /></div>
      </section>

      <section className="grid grid-tips">
        {VALUES.map((value) => (
          <article key={value.title} className={`card tip ${value.tone}`}><span className="icon-tile"><Icon name={value.icon} size={28} /></span><h2>{value.title}</h2><p>{value.text}</p></article>
        ))}
      </section>

      <section className="row-wrap align-start">
        <div className="faq">
          <h2 className="section-title">Pertanyaan yang sering muncul</h2>
          {faqs.map((faq) => {
            const open = faq.id === openId
            return (
              <div key={faq.id} className="card">
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? undefined : faq.id)}><span>{faq.title}</span><span aria-hidden="true" className="display">{open ? '−' : '+'}</span></button>
                {open && <p>{faq.body}</p>}
              </div>
            )
          })}
        </div>
        <form className="card contact tone-ice" onSubmit={(event) => void submit(event)}>
          <h2>Sapa kami</h2>
          <p>Punya ide fitur atau cerita kucing? Kirim saja.</p>
          <label className="field">Nama<input className="input" name="name" autoComplete="name" placeholder="Nama kamu" required pattern=".*\S.*" /></label>
          <label className="field">Email<input className="input" name="email" type="email" autoComplete="email" placeholder="nama@email.com" required /></label>
          <label className="field">Pesan<textarea className="input" name="body" rows={4} placeholder="Ceritakan di sini…" required /></label>
          <button type="submit" className="btn btn-dark" disabled={busy}>Kirim pesan</button>
          <Notice>{notice}</Notice>
        </form>
      </section>
    </>
  )
}
