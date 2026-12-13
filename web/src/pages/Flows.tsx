import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircleIcon, PencilSquareIcon, BoltIcon, PauseCircleIcon, TrashIcon, DocumentDuplicateIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'
import { acctBadgeStyle } from '../lib/accountColors'

interface Flow {
  _id: string
  nombre: string
  activo: boolean
  accountId: string
  cuentaUsername: string
  trigger: { tipo: string; keyword?: string }
}

interface Account { _id: string; username: string }

export default function Flows() {
  const [flows, setFlows] = useState<Flow[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [dupModal, setDupModal] = useState<{ flow: Flow; full: any } | null>(null)
  const [dupAccountId, setDupAccountId] = useState('')

  useEffect(() => {
    api.get<Flow[]>('/flows').then(setFlows).catch(console.error)
    api.get<Account[]>('/instagram/accounts').then(setAccounts).catch(console.error)
  }, [])

  async function toggle(id: string, activo: boolean) {
    await api.put(`/flows/${id}`, { activo: !activo })
    setFlows((prev) => prev.map((f) => f._id === id ? { ...f, activo: !activo } : f))
  }

  async function openDupModal(f: Flow) {
    const full = await api.get<any>(`/flows/${f._id}`)
    setDupAccountId(f.accountId)
    setDupModal({ flow: f, full })
  }

  async function confirmDuplicate() {
    if (!dupModal) return
    const { flow: f, full } = dupModal
    const targetAccount = accounts.find(a => a._id === dupAccountId)
    const copy = await api.post<Flow>('/flows', {
      nombre: `${f.nombre} (copia)`,
      accountId: dupAccountId,
      trigger: full.trigger,
      activo: false,
      nodes: full.nodes ?? [],
      edges: full.edges ?? [],
    })
    setFlows(prev => [{ ...copy, cuentaUsername: targetAccount?.username ?? '' }, ...prev])
    setDupModal(null)
  }

  async function deleteFlow(id: string, nombre: string) {
    if (!confirm(`¿Eliminar el flujo "${nombre}"? Esta acción no se puede deshacer.`)) return
    await api.del(`/flows/${id}`)
    setFlows((prev) => prev.filter((f) => f._id !== id))
  }

  // Agrupar por cuenta
  const grupos = flows.reduce<Record<string, Flow[]>>((acc, f) => {
    const key = f.cuentaUsername || 'Sin cuenta'
    if (!acc[key]) acc[key] = []
    acc[key].push(f)
    return acc
  }, {})

  return (
    <div className="page">
      <header className="page-header">
        <h2>Flujos</h2>
        <Link to="/flows/new" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <PlusCircleIcon width={16} height={16} /> Nuevo flujo
        </Link>
      </header>

      {flows.length === 0 ? (
        <p className="empty">No hay flujos aún.</p>
      ) : (
        Object.entries(grupos).map(([cuenta, grupo]) => (
          <div key={cuenta} style={{ marginBottom: 28 }}>
            <div style={{ ...groupHeader, ...acctBadgeStyle(cuenta), padding: '4px 10px', display: 'inline-flex', borderBottom: 'none', marginBottom: 10 }}>@{cuenta}</div>
            <ul className="flow-list" style={{ marginTop: 0 }}>
              {grupo.map((f) => (
                <li key={f._id} className="flow-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={f.activo ? 'badge-live' : 'badge-paused'}>
                      {f.activo ? 'LIVE' : 'PAUSA'}
                    </span>
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{f.nombre}</strong>
                      <div className="trigger-label">
                        {f.trigger.tipo === 'keyword_comment'
                          ? `Comentario · "${f.trigger.keyword}"`
                          : f.trigger.tipo === 'keyword_dm'
                          ? `DM · "${f.trigger.keyword}"`
                          : f.trigger.tipo}
                      </div>
                    </div>
                  </div>
                  <div className="flow-actions">
                    <Link to={`/flows/${f._id}`} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <PencilSquareIcon width={15} height={15} /> Editar
                    </Link>
                    <button
                      className={`toggle ${f.activo ? 'on' : 'off'}`}
                      onClick={() => toggle(f._id, f.activo)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5 }}
                    >
                      {f.activo
                        ? <><PauseCircleIcon width={14} height={14} /> Pausar</>
                        : <><BoltIcon width={14} height={14} /> Activar</>
                      }
                    </button>
                    <button onClick={() => openDupModal(f)} title="Duplicar flujo" style={btnDel}>
                      <DocumentDuplicateIcon width={14} height={14} />
                    </button>
                    <button onClick={() => deleteFlow(f._id, f.nombre)} title="Eliminar flujo" style={{ ...btnDel, color: '#FCA5A5' }}>
                      <TrashIcon width={14} height={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}

      {/* Modal duplicar */}
      {dupModal && (
        <div style={overlay} onClick={() => setDupModal(null)}>
          <div style={modal} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>Duplicar "{dupModal.flow.nombre}"</h3>
            <label style={{ fontSize: 12, color: '#64748B', display: 'block', marginBottom: 6 }}>Asociar a cuenta</label>
            <select
              value={dupAccountId}
              onChange={e => setDupAccountId(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, marginBottom: 16 }}
            >
              {accounts.map(a => <option key={a._id} value={a._id}>@{a.username}</option>)}
            </select>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setDupModal(null)} style={btnCancel}>Cancelar</button>
              <button onClick={confirmDuplicate} className="btn-primary">Duplicar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const btnDel: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1',
  padding: '4px 6px', borderRadius: 4, display: 'flex', alignItems: 'center',
}

const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
}
const modal: React.CSSProperties = {
  background: '#fff', borderRadius: 12, padding: 24, width: 320, boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
}
const btnCancel: React.CSSProperties = {
  padding: '8px 16px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', fontSize: 13,
}

const groupHeader: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase',
  letterSpacing: '0.08em', padding: '0 0 8px 2px', borderBottom: '1px solid #F1F5F9',
  marginBottom: 8,
}
