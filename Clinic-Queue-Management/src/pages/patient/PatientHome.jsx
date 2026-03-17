import { useEffect, useState } from 'react'
import {
  apiAppointmentDetails,
  apiBookAppointment,
  apiMyAppointments,
  apiMyPrescriptions,
  apiMyReports,
} from '../../lib/cmsApi.js'

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30']

function isoDate(d = new Date()) {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export default function PatientHome() {
  const [appointments, setAppointments] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [date, setDate] = useState(isoDate())
  const [slot, setSlot] = useState(SLOTS[0])

  const [selected, setSelected] = useState(null)
  const [details, setDetails] = useState(null)

  const [prescriptions, setPrescriptions] = useState(null)
  const [reports, setReports] = useState(null)

  // Calculate booked slots for the selected date
  const getBookedSlots = () => {
    if (!appointments) return new Set()
    let booked = []
    for (let i = 0; i < appointments.length; i++) {
      if (appointments[i].date === date) {
        booked.push(appointments[i].slot)
      }
    }
    return new Set(booked)
  }
  const bookedSlots = getBookedSlots()

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const appointmentsData = await apiMyAppointments()
      setAppointments(appointmentsData)
    } catch (err) {
      setError('Could not load appointments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function book() {
    setError(null)
    try {
      await apiBookAppointment({ date, slot })
      await refresh()
    } catch (err) {
      setError('Booking failed. That slot might already be taken.')
    }
  }

  async function openDetails(a) {
    setSelected(a)
    setDetails(null)
    try {
      const detailsData = await apiAppointmentDetails(a.id)
      setDetails(detailsData)
    } catch (err) {
      setDetails({ error: 'Could not load details.' })
    }
  }

  async function loadExtras() {
    setError(null)
    try {
      // Load prescriptions first
      const prescriptionsData = await apiMyPrescriptions()
      setPrescriptions(prescriptionsData)

      // Then load reports
      const reportsData = await apiMyReports()
      setReports(reportsData)
    } catch (error) {
      setError('Could not load prescriptions/reports.')
    }
  }

  return (
    <div className="container">
      {error ? (
        <div className="card" style={{ borderColor: 'rgba(239,68,68,.45)', marginBottom: 12 }}>
          {error}
        </div>
      ) : null}

      <div className="grid2">
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Book appointment</h3>
          <div className="row">
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <select className="input" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s} value={s} disabled={bookedSlots.has(s)}>
                  {s} {bookedSlots.has(s) ? '(taken)' : ''}
                </option>
              ))}
            </select>
            <button className="btn primary" onClick={book}>
              Book
            </button>
          </div>
          <div className="muted" style={{ marginTop: 10, fontSize: 13 }}>
            You&apos;ll get a queue token once the appointment is created.
          </div>
        </div>

        <div className="card">
          <div className="row" style={{ marginBottom: 10 }}>
            <h3>My records</h3>
            <div className="spacer" />
            <button className="btn" onClick={loadExtras}>
              Load
            </button>
          </div>
          <div className="muted" style={{ fontSize: 13 }}>
            Prescriptions: {prescriptions ? prescriptions.length : '—'} · Reports: {reports ? reports.length : '—'}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <h3>My appointments</h3>
          <div className="spacer" />
          <button className="btn" disabled={loading} onClick={refresh}>
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>

        {appointments ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr className="muted" style={{ textAlign: 'left' }}>
                  <th style={{ padding: '8px 6px' }}>Date</th>
                  <th style={{ padding: '8px 6px' }}>Slot</th>
                  <th style={{ padding: '8px 6px' }}>Status</th>
                  <th style={{ padding: '8px 6px' }}>Token</th>
                  <th style={{ padding: '8px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 6px' }}>{a.date}</td>
                    <td style={{ padding: '10px 6px' }}>{a.slot}</td>
                    <td style={{ padding: '10px 6px' }} className="muted">
                      {a.status}
                    </td>
                    <td style={{ padding: '10px 6px' }}>{a.queueEntry?.tokenNumber ?? '—'}</td>
                    <td style={{ padding: '10px 6px' }}>
                      <button className="btn" onClick={() => openDetails(a)}>
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="muted">Loading…</div>
        )}
      </div>

      {selected ? (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row">
            <h3>Appointment details</h3>
            <div className="spacer" />
            <button className="btn" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <div className="muted" style={{ marginTop: 10, fontSize: 13 }}>
            {selected.date} · {selected.slot} · token {selected.queueEntry?.tokenNumber ?? '—'}
          </div>
          <pre style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>
            {details ? JSON.stringify(details, null, 2) : 'Loading…'}
          </pre>
        </div>
      ) : null}
    </div>
  )
}

