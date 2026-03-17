import { useEffect, useState } from 'react'
import { apiAdminClinic, apiAdminCreateUser, apiAdminUsers } from '../../lib/cmsApi.js'

export default function AdminHome() {
  const [clinic, setClinic] = useState(null)
  const [users, setUsers] = useState(null)
  const [error, setError] = useState(null)

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' })
  const [creating, setCreating] = useState(false)

  async function refresh() {
    setError(null)
    try {
      // Load clinic data first
      const clinicData = await apiAdminClinic()
      setClinic(clinicData)

      // Then load users
      const usersData = await apiAdminUsers()
      setUsers(usersData)
    } catch (error) {
      setError('Could not load admin data.')
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function createUser() {
    setCreating(true)
    setError(null)
    try {
      await apiAdminCreateUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      })
      setForm({ name: '', email: '', password: '', role: 'patient' })
      await refresh()
    } catch (error) {
      setError('User creation failed. Try a different email.')
    } finally {
      setCreating(false)
    }
  }

  const canCreate = form.name.trim() && form.email.trim() && form.password && form.role !== 'admin'

  return (
    <div className="container">
      {error ? (
        <div className="card" style={{ borderColor: 'rgba(239,68,68,.45)', marginBottom: 12 }}>
          {error}
        </div>
      ) : null}

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Clinic</h3>
          {clinic ? (
            <div className="muted">
              <div>
                <b style={{ color: 'var(--text)' }}>{clinic.name || '—'}</b> ({clinic.code || '—'})
              </div>
              <div style={{ marginTop: 10 }} className="row">
                <span>Doctors: {clinic.doctors || 0}</span>
                <span>Patients: {clinic.patients || 0}</span>
                <span>Appointments: {clinic.appointments || 0}</span>
              </div>
            </div>
          ) : (
            <div className="muted">Loading…</div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Create user</h3>
          <div className="row">
            <input
              className="input"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              className="input"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
            <input
              className="input"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            />
            <select
              className="input"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
            <button className="btn primary" disabled={creating || !canCreate} onClick={createUser}>
              {creating ? 'Creating…' : 'Create'}
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <h3>Users</h3>
          <div className="spacer" />
          <button className="btn" onClick={refresh}>
            Refresh
          </button>
        </div>

        {users ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr className="muted" style={{ textAlign: 'left' }}>
                  <th style={{ padding: '8px 6px' }}>Name</th>
                  <th style={{ padding: '8px 6px' }}>Email</th>
                  <th style={{ padding: '8px 6px' }}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 6px' }}>{u.name}</td>
                    <td style={{ padding: '10px 6px' }} className="muted">
                      {u.email}
                    </td>
                    <td style={{ padding: '10px 6px' }}>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="muted">Loading…</div>
        )}
      </div>
    </div>
  )
}

