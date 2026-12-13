import { useEffect, useState } from 'react'
import { CheckCircleIcon, ExclamationCircleIcon, ClockIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'
import { acctBadgeStyle } from '../lib/accountColors'

interface Run {
  _id: string
  estado: 'corriendo' | 'esperando' | 'esperando_respuesta' | 'listo' | 'error'
  errorMsg?: string
  createdAt: string
  cuentaUsername: string
  flowId: { nombre: string }
  contactId: { username: string; igScopedId: string }
}

export default function Logs() {
  const [runs, setRuns] = useState<Run[]>([])
  const [loading, setLoading] = useState(false)

  function load() {
    setLoading(true)
    api.get<Run[]>('/runs').then(r => { setRuns(r); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const colorEstado: Record<string, string> = {
    corriendo: 'blue', esperando: 'yellow', esperando_respuesta: 'yellow', listo: 'green', error: 'red',
  }
  const iconEstado: Record<string, React.ReactNode> = {
    corriendo:          <ArrowPathIcon width={14} height={14} />,
    esperando:          <ClockIcon width={14} height={14} />,
    esperando_respuesta:<ClockIcon width={14} height={14} />,
    listo:              <CheckCircleIcon width={14} height={14} />,
    error:              <ExclamationCircleIcon width={14} height={14} />,
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>Logs de ejecución</h2>
        <button onClick={load} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 5 }} disabled={loading}>
          <ArrowPathIcon width={15} height={15} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
          Actualizar
        </button>
      </header>

      {runs.length === 0 ? (
        <p className="empty">Sin ejecuciones aún.</p>
      ) : (
        <ul className="log-list">
          {runs.map((r) => (
            <li key={r._id} className="log-item">
              <span className={`estado estado-${colorEstado[r.estado] ?? 'blue'}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {iconEstado[r.estado]} {r.estado}
              </span>
              <div className="log-detail">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{r.flowId?.nombre ?? '—'}</span>
                  {r.cuentaUsername && (
                    <span style={acctBadgeStyle(r.cuentaUsername)}>@{r.cuentaUsername}</span>
                  )}
                </div>
                <span className="contact-name">
                  @{r.contactId?.username ?? r.contactId?.igScopedId ?? '—'}
                </span>
                {r.errorMsg && <span className="error-msg">{r.errorMsg}</span>}
              </div>
              <span className="log-time">{new Date(r.createdAt).toLocaleString('es-CL')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

