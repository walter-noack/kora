import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'

export default function Settings() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (next !== confirm) { setStatus('error'); setMsg('Las contraseñas no coinciden'); return }
    setStatus('saving')
    try {
      await api.post('/auth/change-password', { currentPassword: current, newPassword: next })
      setStatus('ok')
      setMsg('Contraseña actualizada correctamente')
      setCurrent(''); setNext(''); setConfirm('')
      setTimeout(() => setStatus('idle'), 3000)
    } catch (err: any) {
      setStatus('error')
      setMsg(err?.message ?? 'Error al cambiar la contraseña')
      setTimeout(() => setStatus('idle'), 3500)
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', paddingTop: 8 }}>
      <div style={card}>
        <h2 style={cardTitle}>Cambiar contraseña</h2>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Contraseña actual" show={showCurrent} onToggle={() => setShowCurrent(v => !v)}>
            <input type={showCurrent ? 'text' : 'password'} value={current} onChange={e => setCurrent(e.target.value)} required style={input} placeholder="••••••••" />
          </Field>

          <Field label="Nueva contraseña" show={showNext} onToggle={() => setShowNext(v => !v)}>
            <input type={showNext ? 'text' : 'password'} value={next} onChange={e => setNext(e.target.value)} required minLength={6} style={input} placeholder="Mínimo 6 caracteres" />
          </Field>

          <Field label="Confirmar nueva contraseña">
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required style={input} placeholder="Repite la nueva contraseña" />
          </Field>

          {status !== 'idle' && (
            <div style={{
              padding: '10px 14px', borderRadius: 8, fontSize: 13,
              background: status === 'ok' ? 'rgba(22,163,74,0.08)' : status === 'error' ? 'rgba(220,38,38,0.08)' : 'rgba(100,116,139,0.08)',
              color: status === 'ok' ? '#15803d' : status === 'error' ? '#dc2626' : '#475569',
              border: `1px solid ${status === 'ok' ? 'rgba(22,163,74,0.2)' : status === 'error' ? 'rgba(220,38,38,0.2)' : 'rgba(100,116,139,0.2)'}`,
            }}>
              {status === 'saving' ? 'Guardando...' : msg}
            </div>
          )}

          <button type="submit" disabled={status === 'saving'} style={btnSave}>
            {status === 'saving' ? 'Guardando...' : 'Actualizar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, show, onToggle, children }: { label: string; show?: boolean; onToggle?: () => void; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        {children}
        {onToggle && (
          <button type="button" onClick={onToggle} style={eyeBtn}>
            {show ? <EyeSlashIcon width={16} /> : <EyeIcon width={16} />}
          </button>
        )}
      </div>
    </div>
  )
}

const card: React.CSSProperties = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
  padding: '28px 28px', boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
}
const cardTitle: React.CSSProperties = {
  fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 20px',
}
const labelStyle: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em',
}
const input: React.CSSProperties = {
  width: '100%', padding: '9px 36px 9px 11px', borderRadius: 8,
  border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A',
  fontSize: 13, outline: 'none', boxSizing: 'border-box',
  fontFamily: 'Inter, -apple-system, sans-serif',
}
const eyeBtn: React.CSSProperties = {
  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
  background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex',
}
const btnSave: React.CSSProperties = {
  background: 'linear-gradient(135deg,#FD5256,#FA8400)', color: '#fff',
  border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer',
  fontWeight: 600, fontSize: 13, fontFamily: 'Inter, -apple-system, sans-serif',
}
