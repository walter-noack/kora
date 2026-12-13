import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PlusCircleIcon, CheckCircleIcon, XCircleIcon, ArrowPathIcon, KeyIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'

interface Account {
  _id: string
  username: string
  activa: boolean
  tokenExpiresAt: string
}

const API_BASE = import.meta.env.VITE_API_URL ?? '/api'

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [searchParams, setSearchParams] = useSearchParams()
  const oauthStatus = searchParams.get('oauth')
  const oauthAccounts = searchParams.get('accounts')
  const oauthReason = searchParams.get('reason')

  const [showManual, setShowManual] = useState(false)
  const [token, setToken] = useState('')
  const [igUserId, setIgUserId] = useState('')
  const [manualStatus, setManualStatus] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle')
  const [manualMsg, setManualMsg] = useState('')

  function reload() {
    api.get<Account[]>('/instagram/accounts').then(setAccounts).catch(console.error)
  }

  useEffect(() => {
    reload()
    if (oauthStatus) setTimeout(() => setSearchParams({}), 5000)
  }, [])

  async function connectManual(e: React.FormEvent) {
    e.preventDefault()
    if (!token.trim() || !igUserId.trim()) return
    setManualStatus('saving')
    try {
      const res = await api.post<{ ok: boolean; username: string }>('/instagram/connect', {
        token: token.trim(),
        igUserId: igUserId.trim(),
      })
      setManualMsg(`@${res.username} conectada`)
      setManualStatus('ok')
      setToken(''); setIgUserId(''); setShowManual(false)
      reload()
      setTimeout(() => setManualStatus('idle'), 3000)
    } catch (err: any) {
      setManualStatus('error')
      setManualMsg(err?.message ?? 'Error al conectar')
      setTimeout(() => setManualStatus('idle'), 4000)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>Cuentas conectadas</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" onClick={() => setShowManual(v => !v)} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
            <KeyIcon width={15} /> Manual
          </button>
          <button className="btn-primary" onClick={() => { window.location.href = `${API_BASE}/instagram/auth` }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <PlusCircleIcon width={16} height={16} /> Conectar cuenta
          </button>
        </div>
      </header>

      {oauthStatus === 'ok' && (
        <div style={banner('#dcfce7', '#16a34a')}>✓ {oauthAccounts} conectada{oauthAccounts?.includes(',') ? 's' : ''} correctamente</div>
      )}
      {oauthStatus === 'error' && (
        <div style={banner('#fee2e2', '#dc2626')}>Error al conectar ({oauthReason}). Intenta de nuevo.</div>
      )}
      {manualStatus === 'ok' && (
        <div style={banner('#dcfce7', '#16a34a')}>✓ {manualMsg}</div>
      )}

      {showManual && (
        <form onSubmit={connectManual} style={formStyle}>
          <p style={{ fontSize: 11, color: '#94A3B8', margin: 0 }}>
            Genera el token desde <strong>Meta Business Manager → Usuarios del sistema → kora System User → Generar token</strong>. El IG User ID aparece en la sección "Generar tokens de acceso" de la app.
          </p>
          <input value={token} onChange={e => setToken(e.target.value)} placeholder="Token de acceso" style={inputStyle} />
          <input value={igUserId} onChange={e => setIgUserId(e.target.value)} placeholder="IG User ID (ej: 17841455790053894)" style={{ ...inputStyle, fontFamily: 'monospace' }} />
          {manualStatus === 'error' && <div style={{ fontSize: 12, color: '#dc2626' }}>{manualMsg}</div>}
          <button type="submit" disabled={manualStatus === 'saving'} style={btnStyle}>
            {manualStatus === 'saving' ? <ArrowPathIcon width={14} style={{ animation: 'spin 1s linear infinite' }} /> : 'Conectar'}
          </button>
        </form>
      )}

      {accounts.length === 0 ? (
        <p className="empty">No hay cuentas conectadas aún.</p>
      ) : (
        <ul className="account-list">
          {accounts.map((a) => (
            <li key={a._id} className="account-item">
              {a.activa
                ? <CheckCircleIcon width={18} height={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                : <XCircleIcon width={18} height={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              }
              <strong>@{a.username}</strong>
              <span className="expires">Vence {new Date(a.tokenExpiresAt).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}

      <nav className="quick-nav">
        <Link to="/flows">Flujos</Link>
        <Link to="/contacts">Contactos</Link>
        <Link to="/logs">Logs</Link>
      </nav>
    </div>
  )
}

function banner(bg: string, color: string): React.CSSProperties {
  return { background: bg, color, borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 16, fontWeight: 500 }
}
const formStyle: React.CSSProperties = {
  background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10,
  padding: 16, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8,
}
const inputStyle: React.CSSProperties = {
  padding: '8px 12px', borderRadius: 8, border: '1px solid #E2E8F0',
  background: '#fff', fontSize: 13, outline: 'none',
}
const btnStyle: React.CSSProperties = {
  padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer',
  background: 'linear-gradient(135deg,#FD5256,#FA8400)', color: '#fff',
  fontWeight: 600, fontSize: 13, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 6,
}
