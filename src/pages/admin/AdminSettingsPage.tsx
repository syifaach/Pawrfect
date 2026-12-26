import { useState } from 'react'
import { AdminHeader } from '../../components/AdminLayout'
import { Chip, Notice, SelectField, Switch } from '../../components/ui'
import { useSite } from '../../context/DataContext'
import { ROLE_ABILITY, SITE_PAGES } from '../../lib/labels'
import { useAction } from '../../lib/useAction'
import type { Settings } from '../../types'

const ASSIGNABLE = ['Editor konten', 'Moderator'] as const

export function AdminSettingsPage() {
  const { settings } = useSite()
  const { run, busy, notice, setNotice } = useAction('admin')
  const [form, setForm] = useState(settings)

  function edit(change: Partial<Settings>) {
    setForm({ ...form, ...change })
    setNotice('Ada perubahan yang belum disimpan.')
  }

  function save() {
    const siteName = form.siteName.trim()
    if (!siteName) return setNotice('Nama website tidak boleh kosong.')
    void run((api) => api.saveSettings({ ...form, siteName, maintenance: settings.maintenance }), 'Pengaturan tersimpan.')
  }

  // Mode perawatan langsung berlaku dan tidak ikut menyimpan isian yang belum selesai.
  function toggleMaintenance() {
    const maintenance = !settings.maintenance
    void run((api) => api.saveSettings({ ...settings, maintenance }), maintenance ? 'Mode perawatan aktif.' : 'Website kembali tayang.')
  }

  return (
    <>
      <AdminHeader title="Pengaturan" action={<div className="cluster"><Notice>{notice}</Notice><button type="submit" form="settings" className="btn btn-dark" disabled={busy}>Simpan pengaturan</button></div>}>
        Identitas website, halaman yang tampil, dan siapa saja yang boleh mengelola.
      </AdminHeader>
      <form id="settings" className="stack-lg" onSubmit={(event) => { event.preventDefault(); save() }}>
        <section className="row-wrap">
          <div className="card panel grow-half">
            <h2>Identitas website</h2>
            <label className="field">Nama website<input className="input" value={form.siteName} onChange={(event) => edit({ siteName: event.target.value })} /></label>
            <label className="field">Kalimat pembuka<textarea className="input" rows={3} value={form.tagline} onChange={(event) => edit({ tagline: event.target.value })} /></label>
            <label className="field">Email penerima pesan<input className="input" type="email" placeholder="nama@email.com" value={form.contactEmail} onChange={(event) => edit({ contactEmail: event.target.value })} /></label>
          </div>
          <div className="card panel grow-half">
            <h2>Halaman yang tampil</h2>
            <ul className="toggles">
              {SITE_PAGES.map((page) => {
                const hidden = form.hiddenPages.includes(page.id)
                return (
                  <li key={page.id}>
                    <span><b>{page.label}</b><small>{hidden ? 'Disembunyikan dari menu' : page.note}</small></span>
                    <Switch label={page.label} checked={!hidden} disabled={page.id === 'dashboard'} onChange={(visible) => edit({ hiddenPages: visible ? form.hiddenPages.filter((id) => id !== page.id) : [...form.hiddenPages, page.id] })} />
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
        <section className="card panel">
          <h2>Tim admin</h2>
          <div className="table-scroll">
            <table className="table">
              <thead><tr><th scope="col">Nama</th><th scope="col">Peran</th><th scope="col">Boleh melakukan</th></tr></thead>
              <tbody>
                {form.team.map((member) => (
                  <tr key={member.id}>
                    <th scope="row">{member.name}</th>
                    <td>{member.role === 'Pemilik' ? <Chip tone="dark">Pemilik</Chip> : (
                      <SelectField aria-label={`Peran ${member.name}`} value={member.role} onChange={(event) => {
                        const role = ASSIGNABLE.find((name) => name === event.target.value) ?? 'Moderator'
                        edit({ team: form.team.map((entry) => (entry.id === member.id ? { ...entry, role } : entry)) })
                      }}>{ASSIGNABLE.map((role) => <option key={role}>{role}</option>)}</SelectField>
                    )}</td>
                    <td>{ROLE_ABILITY[member.role]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </form>
      <section className="card panel maintenance tone-slate">
        <div><h2>Mode perawatan</h2><p>{settings.maintenance ? 'Aktif. Pengunjung melihat pesan “Kami sedang bersih-bersih, sebentar ya.”' : 'Tutup website sementara saat ada perbaikan. Admin tetap bisa masuk.'}</p></div>
        <button type="button" className="btn" disabled={busy} onClick={toggleMaintenance}>{settings.maintenance ? 'Buka website lagi' : 'Aktifkan mode perawatan'}</button>
      </section>
    </>
  )
}
