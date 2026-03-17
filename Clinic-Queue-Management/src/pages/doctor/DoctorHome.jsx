import { useEffect, useState } from 'react'
import { apiAddPrescription, apiAddReport, apiDoctorQueue } from '../../lib/cmsApi.js'

export default function DoctorHome() {
  const [queue, setQueue] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const [active, setActive] = useState(null)


  async function load() {
    setLoading(true)
    setError(null)
    try {
      const queueData = await apiDoctorQueue()
      setQueue(queueData)
    } catch (err) {
      setError('Could not load today’s queue.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  function open(item) {
    setActive(item)
  }

  async function submitReport() {
    if (!active) return
    setError(null)
    try {
      let testList = []
      if (tests.trim()) {
        const testStrings = tests.split(',')
        for (let i = 0; i < testStrings.length; i++) {
          const trimmed = testStrings[i].trim()
          if (trimmed) {
            testList.push(trimmed)
          }
        }
      }

      await apiAddReport(active.appointmentId, {
      })
      await load()
    } catch (error) {
      setError('Report submission failed.')
    }
  }

  async function submitPrescription() {
    if (!active) return
    setError(null)
    try {
      let validMedicines = []
      for (let i = 0; i < rx.medicines.length; i++) {
        const med = rx.medicines[i]
        if (med.name.trim() && med.dosage.trim() && med.frequency.trim()) {
          validMedicines.push({
            name: med.name.trim(),
          })
        }
      }

      await apiAddPrescription(active.appointmentId, {
        medicines: validMedicines,
      })
      await load()
    } catch (error) {
      setError('Prescription submission failed.')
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
          <div className="row" style={{ marginBottom: 8 }}>
            <h3>Today&apos;s queue</h3>
            <div className="spacer" />
            <button className="btn" disabled={loading} onClick={load}>
              {loading ? 'Loading…' : 'Refresh'}
            </button>
          </div>

          {queue ? (
            queue.length ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {queue.map((q) => (
                  <button
                    key={q.appointmentId}
                    className="btn"
                    onClick={() => open(q)}
                    style={{
                      textAlign: 'left',
                      borderColor: active?.appointmentId === q.appointmentId ? 'rgba(124,58,237,.7)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <div>
                        <b>Token {q.tokenNumber}</b> · {q.patient?.name ?? '—'}
                        <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                          Slot {q.slot} · {q.status}
                        </div>
                      </div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {String(q.appointmentId).slice(0, 8)}…
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="muted">No patients in queue today.</div>
            )
          ) : (
            <div className="muted">Loading…</div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Add report / prescription</h3>
          {active ? (
            <>
              <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
                Token {active.tokenNumber} · {active.patient?.name ?? '—'} · appointment {active.appointmentId}
              </div>

              <div className="card" style={{ marginBottom: 12 }}>
                <h3 style={{ marginBottom: 10, fontSize: 16 }}>Report</h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  <input className="input" placeholder="Diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
                  <input className="input" placeholder="Tests (comma separated)" value={tests} onChange={(e) => setTests(e.target.value)} />
                  <input className="input" placeholder="Remarks (optional)" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                  <button className="btn primary" disabled={!diagnosis.trim()} onClick={submitReport}>
                    Submit report
                  </button>
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 10, fontSize: 16 }}>Prescription</h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  {rx.medicines.map((m, idx) => (
                    <div key={idx} className="row" style={{ alignItems: 'stretch' }}>
                      <input
                        className="input"
                        placeholder="Medicine"
                        value={m.name}
                        onChange={(e) =>
                          setRx((p) => ({
                            ...p,
                            medicines: p.medicines.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                      />
                      <input
                        className="input"
                        placeholder="Dosage"
                        value={m.dosage}
                        onChange={(e) =>
                          setRx((p) => ({
                            ...p,
                            medicines: p.medicines.map((x, i) => (i === idx ? { ...x, dosage: e.target.value } : x)),
                          }))
                        }
                      />
                      <input
                        className="input"
                        placeholder="Frequency"
                        value={m.frequency}
                        onChange={(e) =>
                          setRx((p) => ({
                            ...p,
                            medicines: p.medicines.map((x, i) => (i === idx ? { ...x, frequency: e.target.value } : x)),
                          }))
                        }
                      />
                      <button
                        className="btn"
                        disabled={rx.medicines.length === 1}
                        onClick={() => setRx((p) => ({ ...p, medicines: p.medicines.filter((_, i) => i !== idx) }))}
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  <div className="row">
                    <button
                      className="btn"
                      onClick={() => setRx((p) => ({ ...p, medicines: [...p.medicines, { name: '', dosage: '', frequency: '' }] }))}
                    >
                      Add medicine
                    </button>
                  </div>

                  <input className="input" placeholder="Notes (optional)" value={rx.notes} onChange={(e) => setRx((p) => ({ ...p, notes: e.target.value }))} />
                  <button className="btn primary" onClick={submitPrescription}>
                    Submit prescription
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="muted">Pick a patient from the queue to add details.</div>
          )}
        </div>
      </div>
    </div>
  )
}

