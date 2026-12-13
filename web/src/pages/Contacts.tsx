import { useEffect, useState } from 'react'
import { UserCircleIcon, TagIcon, TrashIcon, NoSymbolIcon, MagnifyingGlassIcon, ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'
import { acctBadgeStyle } from '../lib/accountColors'

interface Contact {
  _id: string
  username: string
  igScopedId: string
  tags: string[]
  lastMessageAt: string
  optOut: boolean
  cuentaUsername: string
}

interface ContactDetail extends Contact {
  runs: { _id: string; estado: string; flowId: { nombre: string }; createdAt: string }[]
}

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<ContactDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  function load(query = q) {
    setLoading(true)
    const params = query ? `?q=${encodeURIComponent(query)}` : ''
    api.get<Contact[]>(`/contacts${params}`).then(r => { setContacts(r); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function openDetail(id: string) {
    setDetailLoading(true)
    const data = await api.get<ContactDetail>(`/contacts/${id}`)
    setSelected(data)
    setDetailLoading(false)
  }

  async function deleteContact(id: string) {
    if (!confirm('¿Eliminar este contacto?')) return
    await api.del(`/contacts/${id}`)
    setContacts(prev => prev.filter(c => c._id !== id))
    if (selected?._id === id) setSelected(null)
  }

  async function toggleOptOut(c: Contact) {
    const newVal = !c.optOut
    await api.patch(`/contacts/${c._id}/optout`, { optOut: newVal })
    setContacts(prev => prev.map(x => x._id === c._id ? { ...x, optOut: newVal } : x))
    if (selected?._id === c._id) setSelected(s => s ? { ...s, optOut: newVal } : s)
  }

  const estadoColor: Record<string, string> = {
    listo: '#16a34a', error: '#dc2626', esperando: '#d97706', esperando_respuesta: '#d97706', corriendo: '#2563eb',
  }

  return (
    <div className="page" style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
      {/* Lista */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <header className="page-header">
          <h2>Contactos</h2>
          <span className="count">{contacts.length}</span>
          <button onClick={() => load()} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }} disabled={loading}>
            <ArrowPathIcon width={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} /> Actualizar
          </button>
        </header>

        {/* Búsqueda */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <MagnifyingGlassIcon width={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load(q)}
            placeholder="Buscar por username…"
            style={{ width: '100%', padding: '8px 10px 8px 30px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, background: '#F8FAFC', boxSizing: 'border-box' }}
          />
        </div>

        {contacts.length === 0 ? (
          <p className="empty">Ningún contacto aún.</p>
        ) : (
          <ul className="contact-list">
            {contacts.map((c) => (
              <li
                key={c._id}
                className="contact-item"
                onClick={() => openDetail(c._id)}
                style={{ cursor: 'pointer', opacity: c.optOut ? 0.5 : 1, background: selected?._id === c._id ? '#F8FAFC' : undefined }}
              >
                <UserCircleIcon width={34} height={34} style={{ color: c.optOut ? '#CBD5E1' : 'var(--muted)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 13 }}>@{c.username || c.igScopedId}</strong>
                    {c.cuentaUsername && <span style={acctBadgeStyle(c.cuentaUsername)}>@{c.cuentaUsername}</span>}
                    {c.optOut && <span style={{ fontSize: 10, fontWeight: 700, background: '#FEE2E2', color: '#DC2626', padding: '2px 7px', borderRadius: 4 }}>opt-out</span>}
                  </div>
                  {c.tags?.length > 0 && (
                    <div className="tags" style={{ marginTop: 3 }}>
                      <TagIcon width={11} height={11} style={{ color: 'var(--orange)' }} />
                      {c.tags.map(t => <span key={t} className="tag">{t}</span>)}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                  <button onClick={() => toggleOptOut(c)} title={c.optOut ? 'Quitar opt-out' : 'Marcar opt-out'} style={btnIcon}>
                    {c.optOut ? <CheckCircleIcon width={15} style={{ color: '#16a34a' }} /> : <NoSymbolIcon width={15} />}
                  </button>
                  <button onClick={() => deleteContact(c._id)} title="Eliminar" style={{ ...btnIcon, color: '#FCA5A5' }}>
                    <TrashIcon width={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Panel de detalle */}
      {(selected || detailLoading) && (
        <div style={detailPanel}>
          {detailLoading ? (
            <div style={{ padding: 24, color: '#94A3B8', fontSize: 13 }}>Cargando…</div>
          ) : selected ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>@{selected.username || selected.igScopedId}</div>
                  {selected.cuentaUsername && <div style={{ ...acctBadgeStyle(selected.cuentaUsername), display: 'inline-block', marginTop: 4 }}>@{selected.cuentaUsername}</div>}
                </div>
                <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 18 }}>✕</button>
              </div>

              <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Ejecuciones</div>
              {selected.runs?.length === 0 ? (
                <p style={{ fontSize: 12, color: '#94A3B8' }}>Sin ejecuciones.</p>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selected.runs?.map(r => (
                    <li key={r._id} style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{r.flowId?.nombre ?? '—'}</span>
                      <span style={{ color: estadoColor[r.estado] ?? '#64748B', fontWeight: 600, fontSize: 11 }}>{r.estado}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}

const btnIcon: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', padding: '4px', borderRadius: 4, display: 'flex', alignItems: 'center',
}
const detailPanel: React.CSSProperties = {
  width: 280, flexShrink: 0, background: '#F8FAFC', border: '1px solid #E2E8F0',
  borderRadius: 12, padding: 20, position: 'sticky', top: 20,
}
