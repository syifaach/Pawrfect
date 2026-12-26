import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Notice, SelectField } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { useAction } from '../../lib/useAction'

export function NewCatPage() {
  const { settings } = useSite()
  const { run, busy, notice } = useAction()
  const navigate = useNavigate()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const name = text('name')
    const saved = await run((api) => api.addCat({
      name, breed: text('breed'), age: text('age'), weightKg: Number(text('weight')),
      sex: text('sex') === 'Betina' ? 'Betina' : 'Jantan', sterilized: form.get('sterilized') === 'on',
    }))
    if (saved) void navigate('/cats', { state: { added: name } })
  }

  return (
    <>
      <title>{`Tambah kucing · ${settings.siteName}`}</title>
      <form className="card form-card" onSubmit={(event) => void submit(event)}>
        <h1>Tambah anggota baru</h1>
        <p>Admin akan meninjau profil ini sebelum tayang.</p>
        <label className="field">Nama<input className="input" name="name" required pattern=".*\S.*" maxLength={30} /></label>
        <label className="field">Ras<input className="input" name="breed" required pattern=".*\S.*" placeholder="Misalnya: Persia" maxLength={40} /></label>
        <div className="form-row">
          <label className="field">Umur<input className="input" name="age" required pattern=".*\S.*" placeholder="Misalnya: 2 tahun" maxLength={20} /></label>
          <label className="field">Berat (kg)<input className="input" name="weight" type="number" min="0.1" max="20" step="0.1" required /></label>
          <label className="field">Jenis kelamin<SelectField name="sex" aria-label="Jenis kelamin"><option>Betina</option><option>Jantan</option></SelectField></label>
        </div>
        <label className="check"><input type="checkbox" name="sterilized" />Sudah steril</label>
        <div className="cluster"><button type="submit" className="btn btn-dark" disabled={busy}>Kirim untuk ditinjau</button><Link className="btn" to="/cats">Batal</Link></div>
        <Notice>{notice}</Notice>
      </form>
    </>
  )
}
