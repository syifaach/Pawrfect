import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { CatFace } from '../../components/CatFace'
import { useAuth } from '../../context/AuthContext'
import { DEMO_ADMIN } from '../../data/seed'
import { InvalidCredentialsError } from '../../services/api'

export function LoginPage() {
  const { session, login } = useAuth()
  const location = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)

  if (session) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/admin'} replace />
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await login({ email: String(form.get('email')), password: String(form.get('password')) })
    } catch (reason) {
      setError(reason instanceof InvalidCredentialsError ? reason.message : 'Login gagal. Coba lagi.')
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <title>Login admin · Pawrfect</title>
      <div className="login-art" aria-hidden="true"><CatFace coat="white" whiskers /></div>
      <form className="login-form" onSubmit={(event) => void submit(event)}>
        <div><h1>Masuk ke ruang admin</h1><p>Khusus pengelola Pawrfect.</p></div>
        <label className="field">Email<input className="input" type="email" name="email" autoComplete="username" required aria-invalid={Boolean(error)} /></label>
        <div className="field">
          <label htmlFor="password">Kata sandi</label>
          <span className="password">
            <input id="password" className="input" type={visible ? 'text' : 'password'} name="password" autoComplete="current-password" required aria-invalid={Boolean(error)} />
            <button type="button" aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onClick={() => setVisible(!visible)}>{visible ? 'Tutup' : 'Lihat'}</button>
          </span>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="btn btn-dark" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
        <p className="demo">Akun demo: <b>{DEMO_ADMIN.email}</b>, kata sandi <b>{DEMO_ADMIN.password}</b></p>
        <Link to="/">Kembali ke website</Link>
      </form>
    </main>
  )
}
