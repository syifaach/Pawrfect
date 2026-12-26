import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Chip, FilterTabs, Meter, Notice } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { nextMeal, publishedContent } from '../../lib/care'
import { dateKey } from '../../lib/format'
import { useAction } from '../../lib/useAction'
import type { FoodType } from '../../types'

type StockFilter = 'Semua' | FoodType

const FILTERS: StockFilter[] = ['Semua', 'Kering', 'Basah', 'Camilan']
const TIP_TONES = ['tone-blue', '', 'tone-dark']

export function FoodPage() {
  const { settings, care, content } = useSite()
  const { run, busy, notice } = useAction()
  const [filter, setFilter] = useState<StockFilter>('Semua')
  const [editing, setEditing] = useState(false)

  const today = dateKey(new Date())
  const done = care.meals.filter((meal) => meal.doneOn === today).length
  const upcoming = nextMeal(care.meals, today)
  const stock = care.stock.filter((item) => filter === 'Semua' || item.type === filter)

  async function saveTimes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const times = Object.fromEntries(care.meals.map((meal) => [meal.id, String(form.get(meal.id))]))
    if (await run((api) => api.setMealTimes(times), 'Jadwal makan diperbarui.')) setEditing(false)
  }

  return (
    <>
      <title>{`Food · ${settings.siteName}`}</title>
      <section className="row-wrap">
        <div className="page-intro">
          <Chip tone="blue">Food corner</Chip>
          <h1>Menu harian si meong, nyam!</h1>
          <p className="lead">Atur porsi, jadwal, dan stok makanan tiap kucing supaya perut kenyang dan berat badan tetap ideal.</p>
          <div className="cluster">
            <button type="button" className="btn btn-dark" disabled={!upcoming || busy} onClick={() => upcoming && void run((api) => api.logMeal(upcoming.id), `${upcoming.name} tercatat selesai.`)}>+ Catat pemberian makan</button>
            <button type="button" className="btn" aria-expanded={editing} onClick={() => setEditing(!editing)}>Atur jadwal</button>
          </div>
          {editing && (
            <form className="card meal-form" onSubmit={(event) => void saveTimes(event)}>
              {care.meals.map((meal) => <label key={meal.id} className="field">{meal.name}<input className="input" type="time" name={meal.id} defaultValue={meal.time} required /></label>)}
              <button type="submit" className="btn btn-dark" disabled={busy}>Simpan jadwal</button>
            </form>
          )}
          <Notice>{notice}</Notice>
        </div>
        <div className="card tone-slate portion">
          <span className="eyebrow">Porsi hari ini</span>
          <p className="big-count"><strong>{done}/{care.meals.length}</strong> waktu makan selesai</p>
          <div className="segments" aria-hidden="true">{care.meals.map((meal, index) => <span key={meal.id} className={index < done ? 'on' : undefined} />)}</div>
          <p>{upcoming ? `${upcoming.name} pukul ${upcoming.time.replace(':', '.')} · ${upcoming.menu}.` : 'Semua waktu makan hari ini sudah tercatat.'}</p>
        </div>
      </section>

      <section className="card panel">
        <div className="between"><h2>Rencana makan per kucing</h2><small>Porsi dalam gram per sekali makan</small></div>
        <div className="table-scroll">
          <table className="plan-table">
            <thead><tr><th scope="col">Kucing</th><th scope="col">Pagi</th><th scope="col">Siang</th><th scope="col">Malam</th><th scope="col">Catatan</th></tr></thead>
            <tbody>{care.mealPlans.map((plan) => <tr key={plan.catName}><th scope="row">{plan.catName}</th><td>{plan.morning}</td><td>{plan.noon}</td><td>{plan.evening}</td><td>{plan.note}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="stack">
        <div className="between"><h2 className="section-title">Stok di lemari</h2><FilterTabs<StockFilter> label="Filter jenis makanan" options={FILTERS.map((value) => ({ value, label: value }))} value={filter} onChange={setFilter} /></div>
        <ul className="grid grid-stock">
          {stock.map((item) => (
            <li key={item.id} className="card stock-card">
              <div className="between"><span className={`icon-tile stock-${item.type.toLowerCase()}`}><Icon name="bowl" size={26} /></span><Chip>{item.type}</Chip></div>
              <div><h3>{item.name}</h3><small>{item.left}</small></div>
              <Meter label={`Sisa ${item.name}`} percent={item.percent} low={item.percent <= 25} />
              <b className="small">{item.status}</b>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Tips makan" className="grid grid-tips">
        {publishedContent(content, 'Tips makan').map((tip, index) => (
          <article key={tip.id} className={`card tip ${TIP_TONES[index % TIP_TONES.length]}`}><h3>{tip.title}</h3><p>{tip.body}</p></article>
        ))}
      </section>
    </>
  )
}
