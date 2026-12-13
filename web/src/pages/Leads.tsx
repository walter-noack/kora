import { useEffect, useState } from 'react'
import { api } from '../lib/api'

interface Lead {
  _id: string
  igUsername: string
  igUserId: string
  cuenta: string
  servicio: string
  palabraClave: string
  mediaId: string
  etapa: string
  correo: string
  respuestaCalificadora: string
  optOut: boolean
  createdAt: string
}

interface Stats {
  [mediaId: string]: { comentarios: number; dms: number; correos: number }
}

const ETAPA_LABEL: Record<string, string> = {
  comento: 'Comentó',
  dm_enviado: 'DM enviado',
  respondio: 'Respondió',
  correo_capturado: 'Correo ✓',
  agendo: 'Agendó',
  pago: 'Pagó',
}

const ETAPA_COLOR: Record<string, string> = {
  comento: '#94A3B8',
  dm_enviado: '#60A5FA',
  respondio: '#A78BFA',
  correo_capturado: '#34D399',
  agendo: '#FBBF24',
  pago: '#10B981',
}

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats>({})
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState({ cuenta: '', servicio: '', etapa: '', mediaId: '' })
  const [loading, setLoading] = useState(false)

  async function deleteLead(id: string) {
    if (!confirm('¿Eliminar este lead?')) return
    await api.del(`/leads/${id}`)
    setLeads(prev => prev.filter(l => l._id !== id))
    setTotal(prev => prev - 1)
  }

  async function load() {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.cuenta) params.set('cuenta', filters.cuenta)
    if (filters.servicio) params.set('servicio', filters.servicio)
    if (filters.etapa) params.set('etapa', filters.etapa)
    if (filters.mediaId) params.set('mediaId', filters.mediaId)
    const [res, s] = await Promise.all([
      api.get<{ leads: Lead[]; total: number }>(`/leads?${params}`),
      api.get<Stats>(`/leads/stats?${params}`),
    ])
    setLeads(res.leads)
    setTotal(res.total)
    setStats(s)
    setLoading(false)
  }

  useEffect(() => { load() }, [filters])

  function exportCsv() {
    const params = new URLSearchParams()
    if (filters.cuenta) params.set('cuenta', filters.cuenta)
    if (filters.servicio) params.set('servicio', filters.servicio)
    if (filters.etapa) params.set('etapa', filters.etapa)
    if (filters.mediaId) params.set('mediaId', filters.mediaId)
    const token = localStorage.getItem('token') ?? ''
    const base = import.meta.env.VITE_API_URL ?? '/api'
    const url = `${base}/leads/export.csv?${params}`
    // Fetch con auth header y disparar descarga
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'leads.csv'
        a.click()
      })
  }

  const f = filters
  const set = (k: keyof typeof filters) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setFilters(prev => ({ ...prev, [k]: e.target.value }))

  const statsEntries = Object.entries(stats)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Stats por reel */}
      {statsEntries.length > 0 && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {statsEntries.map(([mediaId, s]) => (
            <div key={mediaId} style={statCard}>
              <div style={statReel}>{mediaId || '—'}</div>
              <div style={statRow}><span style={statNum}>{s.comentarios}</span><span style={statLbl}>comentarios</span></div>
              <div style={statRow}><span style={statNum}>{s.dms}</span><span style={statLbl}>DMs</span></div>
              <div style={statRow}><span style={{ ...statNum, color: '#34D399' }}>{s.correos}</span><span style={statLbl}>correos</span></div>
            </div>
          ))}
        </div>
      )}

      {/* Filtros + export */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={f.cuenta} onChange={set('cuenta')} style={sel}>
          <option value="">Todas las cuentas</option>
          <option value="mellamowalter">mellamowalter</option>
          <option value="ensustenta">ensustenta</option>
        </select>
        <select value={f.servicio} onChange={set('servicio')} style={sel}>
          <option value="">Todos los servicios</option>
          <option value="digital">digital</option>
          <option value="ambiental">ambiental</option>
        </select>
        <select value={f.etapa} onChange={set('etapa')} style={sel}>
          <option value="">Todas las etapas</option>
          {Object.entries(ETAPA_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <input value={f.mediaId} onChange={set('mediaId')} placeholder="Filtrar por reel ID" style={{ ...sel, width: 180 }} />
        <button onClick={exportCsv} style={btnExport}>Exportar CSV</button>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#94A3B8' }}>{total} leads</span>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto' }}>
        <table style={table}>
          <thead>
            <tr>
              {['Usuario','Cuenta','Servicio','Keyword','Reel','Etapa','Correo','Respuesta','Fecha',''].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: '#94A3B8', fontSize: 13 }}>Cargando...</td></tr>
            ) : leads.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: '#94A3B8', fontSize: 13 }}>Sin leads con estos filtros</td></tr>
            ) : leads.map(l => (
              <tr key={l._id} style={{ opacity: l.optOut ? 0.4 : 1 }}>
                <td style={td}><span style={username}>@{l.igUsername || l.igUserId}</span></td>
                <td style={td}>{l.cuenta || '—'}</td>
                <td style={td}>{l.servicio || '—'}</td>
                <td style={td}><code style={keyword}>{l.palabraClave}</code></td>
                <td style={td}><code style={keyword}>{l.mediaId?.slice(-6) || '—'}</code></td>
                <td style={td}>
                  <span style={{ ...badge, background: ETAPA_COLOR[l.etapa] + '22', color: ETAPA_COLOR[l.etapa] }}>
                    {ETAPA_LABEL[l.etapa] ?? l.etapa}
                  </span>
                </td>
                <td style={td}>{l.correo || <span style={{ color: '#94A3B8' }}>—</span>}</td>
                <td style={{ ...td, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={l.respuestaCalificadora}>
                  {l.respuestaCalificadora || <span style={{ color: '#94A3B8' }}>—</span>}
                </td>
                <td style={{ ...td, whiteSpace: 'nowrap', color: '#94A3B8' }}>
                  {new Date(l.createdAt).toLocaleDateString('es-CL')}
                </td>
                <td style={td}>
                  <button onClick={() => deleteLead(l._id)} title="Eliminar lead" style={btnDel}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const statCard: React.CSSProperties = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10,
  padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 160,
}
const statReel: React.CSSProperties = { fontSize: 10, color: '#94A3B8', fontFamily: 'monospace', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
const statRow: React.CSSProperties = { display: 'flex', alignItems: 'baseline', gap: 6 }
const statNum: React.CSSProperties = { fontSize: 20, fontWeight: 700, color: '#0F172A' }
const statLbl: React.CSSProperties = { fontSize: 11, color: '#94A3B8' }

const sel: React.CSSProperties = {
  padding: '7px 10px', borderRadius: 8, border: '1px solid #E2E8F0',
  background: '#F8FAFC', fontSize: 12, color: '#0F172A', outline: 'none',
}
const btnExport: React.CSSProperties = {
  padding: '7px 14px', borderRadius: 8, border: '1px solid #E2E8F0',
  background: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#475569',
}

const table: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 13 }
const th: React.CSSProperties = { textAlign: 'left', padding: '8px 12px', fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' }
const td: React.CSSProperties = { padding: '10px 12px', borderBottom: '1px solid #F1F5F9', color: '#334155', verticalAlign: 'middle' }
const username: React.CSSProperties = { fontWeight: 600, color: '#0F172A' }
const keyword: React.CSSProperties = { background: '#F1F5F9', padding: '2px 6px', borderRadius: 4, fontSize: 11 }
const badge: React.CSSProperties = { padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 }
const btnDel: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', fontSize: 13, padding: '2px 6px', borderRadius: 4, lineHeight: 1 }
