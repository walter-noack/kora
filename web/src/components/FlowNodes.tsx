import { Handle, Position } from '@xyflow/react'
import { BoltIcon, ChatBubbleLeftIcon, TagIcon, ClockIcon, CursorArrowRaysIcon, InboxArrowDownIcon } from '@heroicons/react/24/outline'

function NodeShell({ accent, Icon, label, children, source = true, target = true }: {
  accent: string; Icon: any; label: string; children: React.ReactNode
  source?: boolean; target?: boolean
}) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 10,
      minWidth: 200,
      display: 'flex',
      overflow: 'hidden',
      boxShadow: '0 1px 4px rgba(15,23,42,0.07)',
      fontFamily: 'Inter, -apple-system, sans-serif',
    }}>
      {/* Banda lateral de color */}
      <div style={{ width: 4, background: accent, flexShrink: 0 }} />

      <div style={{ padding: '10px 13px', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }}>
          <Icon width={12} style={{ color: accent }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: accent, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</span>
        </div>
        <div style={{ color: '#475569', fontSize: 12.5, lineHeight: 1.4 }}>{children}</div>
      </div>

      {target && <Handle type="target" position={Position.Top} style={{ background: accent, border: '2px solid #fff', width: 10, height: 10 }} />}
      {source && <Handle type="source" position={Position.Bottom} style={{ background: accent, border: '2px solid #fff', width: 10, height: 10 }} />}
    </div>
  )
}

export function TriggerNode({ data }: { data: any }) {
  const kwLabel = data.keyword ? `"${data.keyword}"` : '…'
  const desc =
    data.tipo === 'keyword_dm'      ? `DM con ${kwLabel}` :
    data.tipo === 'first_message'   ? 'Primer mensaje recibido' :
    `Comentario con ${kwLabel}${data.postId ? ` en post …${data.postId.slice(-6)}` : ' (cualquier post)'}`
  return (
    <NodeShell accent="#FD5256" Icon={BoltIcon} label="Disparador" target={false}>
      {desc}
    </NodeShell>
  )
}

export function SendDMNode({ data }: { data: any }) {
  const preview = data.text ? `"${data.text.slice(0, 48)}${data.text.length > 48 ? '…' : ''}"` : 'Sin mensaje configurado'
  return (
    <NodeShell accent="#FA8400" Icon={ChatBubbleLeftIcon} label="Enviar DM">
      {preview}
    </NodeShell>
  )
}

export function TagNode({ data }: { data: any }) {
  return (
    <NodeShell accent="#FD5256" Icon={TagIcon} label="Etiquetar">
      {data.tag ? `Etiqueta: ${data.tag}` : 'Sin etiqueta configurada'}
    </NodeShell>
  )
}

export function SendDMButtonNode({ data }: { data: any }) {
  return (
    <NodeShell accent="#7C3AED" Icon={CursorArrowRaysIcon} label="Botón de respuesta">
      <div style={{ marginBottom: 3 }}>{data.text ? `"${data.text.slice(0, 40)}…"` : 'Sin mensaje'}</div>
      <div style={{ display: 'inline-block', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 4, padding: '2px 8px', fontSize: 11, color: '#7C3AED' }}>
        {data.buttonLabel || 'Botón'}
      </div>
    </NodeShell>
  )
}

export function CollectInputNode({ data }: { data: any }) {
  const preview = data.text ? `"${data.text.slice(0, 40)}${data.text.length > 40 ? '…' : ''}"` : 'Sin pregunta configurada'
  return (
    <NodeShell accent="#0EA5E9" Icon={InboxArrowDownIcon} label="Recopilar respuesta">
      <div style={{ marginBottom: 3 }}>{preview}</div>
      <div style={{ fontSize: 11, color: '#64748B' }}>
        Campo: <strong>{data.field || '—'}</strong>{data.validate === 'email' ? ' · validar email' : ''}
      </div>
    </NodeShell>
  )
}

export function WaitNode({ data }: { data: any }) {
  const mins = Math.round((data.delayMs ?? 60000) / 60000)
  return (
    <NodeShell accent="#64748B" Icon={ClockIcon} label="Esperar">
      {mins} minuto{mins !== 1 ? 's' : ''} antes del siguiente paso
    </NodeShell>
  )
}
