import { useState, useEffect } from 'react'
import type { Node } from '@xyflow/react'
import {
  BoltIcon,
  ChatBubbleLeftIcon,
  TagIcon,
  ClockIcon,
  XMarkIcon,
  CursorArrowRaysIcon,
} from '@heroicons/react/24/outline'

interface Props {
  node: Node
  onChange: (data: Record<string, unknown>) => void
  onClose: () => void
}

const VARS = [
  { tag: '{{nombre}}',  desc: 'Nombre del contacto' },
  { tag: '{{usuario}}', desc: 'Username (@handle)' },
  { tag: '{{keyword}}', desc: 'Palabra que activó el flujo' },
  { tag: '{{fecha}}',   desc: 'Fecha actual' },
]

const NODE_META: Record<string, { label: string; color: string; Icon: any }> = {
  trigger:      { label: 'Disparador',       color: '#FD5256', Icon: BoltIcon },
  sendDM:       { label: 'Enviar DM',        color: '#FA8400', Icon: ChatBubbleLeftIcon },
  sendDMButton: { label: 'Botón respuesta',  color: '#7C3AED', Icon: CursorArrowRaysIcon },
  collectInput: { label: 'Pedir respuesta',  color: '#0EA5E9', Icon: ChatBubbleLeftIcon },
  tagContact:   { label: 'Etiquetar',        color: '#FD5256', Icon: TagIcon },
  wait:         { label: 'Esperar',          color: '#64748B', Icon: ClockIcon },
}

export function NodePanel({ node, onChange, onClose }: Props) {
  const remote = node.data as Record<string, any>
  const [local, setLocal] = useState<Record<string, any>>(remote)

  useEffect(() => { setLocal(remote) }, [node.id])

  function set(patch: Record<string, unknown>) { setLocal((p) => ({ ...p, ...patch })) }
  function flush(patch?: Record<string, unknown>) { onChange(patch ? { ...local, ...patch } : local) }

  const meta = NODE_META[node.type as string] ?? { label: node.type, color: '#64748B', Icon: BoltIcon }

  return (
    <div style={{
      width: 272, height: '100%', display: 'flex', flexDirection: 'column',
      fontFamily: 'Inter, -apple-system, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px', borderBottom: '1px solid #F1F5F9',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ background: `${meta.color}18`, borderRadius: 7, padding: 5, display: 'flex' }}>
            <meta.Icon width={14} style={{ color: meta.color }} />
          </div>
          <span style={{ fontWeight: 600, fontSize: 13.5, color: '#0F172A' }}>{meta.label}</span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', padding: 4 }}>
          <XMarkIcon width={16} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>

        {node.type === 'trigger' && (
          <p style={{ color: '#64748B', fontSize: 12.5, lineHeight: 1.6, margin: 0 }}>
            Configura el tipo de disparador y la palabra clave en el panel izquierdo.
          </p>
        )}

        {node.type === 'sendDM' && (
          <Field label="Mensaje a enviar">
            <textarea
              id="dm-text"
              value={local.text ?? ''}
              rows={5}
              onChange={(e) => set({ text: e.target.value })}
              onBlur={() => flush()}
              placeholder="Hola {{nombre}}, gracias por escribir..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
            <p style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>Haz clic en una variable para insertarla:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {VARS.map((v) => (
                <button
                  key={v.tag}
                  type="button"
                  title={v.desc}
                  onClick={() => {
                    const el = document.getElementById('dm-text') as HTMLTextAreaElement
                    const start = el?.selectionStart ?? (local.text ?? '').length
                    const current = local.text ?? ''
                    const next = current.slice(0, start) + v.tag + current.slice(start)
                    set({ text: next })
                    flush({ text: next })
                    setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length) }, 0)
                  }}
                  style={chipStyle}
                >
                  {v.tag}
                </button>
              ))}
            </div>
          </Field>
        )}

        {node.type === 'sendDMButton' && (
          <>
            <Field label="Mensaje de apertura">
              <textarea
                id="dmb-text"
                value={local.text ?? ''}
                rows={4}
                onChange={(e) => set({ text: e.target.value })}
                onBlur={() => flush()}
                placeholder="¡Hola! Apreta el botón y te envío el link 👇"
                style={{ ...inputStyle, resize: 'vertical' }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {VARS.map((v) => (
                  <button key={v.tag} type="button" title={v.desc}
                    onClick={() => {
                      const el = document.getElementById('dmb-text') as HTMLTextAreaElement
                      const start = el?.selectionStart ?? (local.text ?? '').length
                      const next = (local.text ?? '').slice(0, start) + v.tag + (local.text ?? '').slice(start)
                      set({ text: next }); flush({ text: next })
                      setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length) }, 0)
                    }}
                    style={chipStyle}>{v.tag}</button>
                ))}
              </div>
            </Field>
            <Field label="Texto del botón">
              <input
                value={local.buttonLabel ?? ''}
                onChange={(e) => set({ buttonLabel: e.target.value })}
                onBlur={() => flush()}
                placeholder="Obtener el link"
                style={inputStyle}
              />
            </Field>
          </>
        )}

        {node.type === 'collectInput' && (
          <>
            <Field label="Pregunta / mensaje">
              <textarea
                id="ci-text"
                value={local.text ?? ''}
                rows={4}
                onChange={(e) => set({ text: e.target.value })}
                onBlur={() => flush()}
                placeholder="¿Cuál es tu correo electrónico?"
                style={{ ...inputStyle, resize: 'vertical' }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {VARS.map((v) => (
                  <button key={v.tag} type="button" title={v.desc}
                    onClick={() => {
                      const el = document.getElementById('ci-text') as HTMLTextAreaElement
                      const start = el?.selectionStart ?? (local.text ?? '').length
                      const next = (local.text ?? '').slice(0, start) + v.tag + (local.text ?? '').slice(start)
                      set({ text: next }); flush({ text: next })
                      setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length) }, 0)
                    }}
                    style={chipStyle}>{v.tag}</button>
                ))}
              </div>
            </Field>
            <Field label="Guardar respuesta en campo">
              <input
                value={local.field ?? ''}
                onChange={(e) => set({ field: e.target.value })}
                onBlur={() => flush()}
                placeholder="correo, respuestaCalificadora..."
                style={inputStyle}
              />
            </Field>
            <Field label="Validación">
              <select
                value={local.validate ?? ''}
                onChange={(e) => { set({ validate: e.target.value }); flush({ validate: e.target.value }) }}
                style={inputStyle}
              >
                <option value="">Sin validación</option>
                <option value="email">Email válido</option>
              </select>
            </Field>
            {local.validate === 'email' && (
              <Field label="Mensaje si email inválido">
                <input
                  value={local.errorText ?? ''}
                  onChange={(e) => set({ errorText: e.target.value })}
                  onBlur={() => flush()}
                  placeholder="Ese correo no parece válido ¿Puedes revisarlo?"
                  style={inputStyle}
                />
              </Field>
            )}
          </>
        )}

        {node.type === 'tagContact' && (
          <Field label="Etiqueta">
            <input
              value={local.tag ?? ''}
              onChange={(e) => set({ tag: e.target.value })}
              onBlur={() => flush()}
              placeholder="lead, cliente, interesado..."
              style={inputStyle}
            />
          </Field>
        )}

        {node.type === 'wait' && (
          <Field label="Tiempo de espera (minutos)">
            <input
              type="number"
              min={1}
              value={Math.round((local.delayMs ?? 60000) / 60000)}
              onChange={(e) => set({ delayMs: Number(e.target.value) * 60000 })}
              onBlur={() => flush()}
              style={inputStyle}
            />
          </Field>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ color: '#64748B', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0F172A',
  padding: '9px 11px', borderRadius: 7, fontSize: 13, outline: 'none', width: '100%',
  fontFamily: 'Inter, -apple-system, sans-serif',
}

const chipStyle: React.CSSProperties = {
  background: 'rgba(253,82,86,0.07)', border: '1px solid rgba(253,82,86,0.2)',
  color: '#C0392B', borderRadius: 5, padding: '3px 8px', fontSize: 11.5,
  fontFamily: 'monospace', cursor: 'pointer', fontWeight: 500,
}
