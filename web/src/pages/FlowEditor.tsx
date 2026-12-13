import { useCallback, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  ArrowLeftIcon,
  ChatBubbleLeftIcon,
  TagIcon,
  ClockIcon,
  BoltIcon,
  CheckIcon,
  CursorArrowRaysIcon,
} from '@heroicons/react/24/outline'
import { api } from '../lib/api'
import { NodePanel } from '../components/NodePanel'
import { TriggerNode, SendDMNode, SendDMButtonNode, TagNode, WaitNode, CollectInputNode } from '../components/FlowNodes'

const nodeTypes = { trigger: TriggerNode, sendDM: SendDMNode, sendDMButton: SendDMButtonNode, tagContact: TagNode, wait: WaitNode, collectInput: CollectInputNode }

const NODE_PALETTE = [
  { type: 'sendDM',       label: 'Enviar DM',      Icon: ChatBubbleLeftIcon,  color: '#FA8400', bg: 'rgba(250,132,0,0.07)' },
  { type: 'collectInput', label: 'Pedir respuesta', Icon: CursorArrowRaysIcon, color: '#0EA5E9', bg: 'rgba(14,165,233,0.07)' },
  { type: 'sendDMButton', label: 'Botón respuesta', Icon: CursorArrowRaysIcon, color: '#7C3AED', bg: 'rgba(124,58,237,0.07)' },
  { type: 'tagContact',   label: 'Etiquetar',       Icon: TagIcon,             color: '#FD5256', bg: 'rgba(253,82,86,0.07)' },
  { type: 'wait',         label: 'Esperar',         Icon: ClockIcon,           color: '#64748B', bg: 'rgba(100,116,139,0.07)' },
]

export default function FlowEditor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [nombre, setNombre] = useState('Nuevo flujo')
  const [trigger, setTrigger] = useState({ tipo: 'keyword_dm', keyword: '', postId: '', replyTexts: [''], servicio: '' })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = nodes.find((n) => n.id === selectedId) ?? null
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [activo, setActivo] = useState(false)
  const [accountId, setAccountId] = useState('')
  const [accounts, setAccounts] = useState<{ _id: string; username: string }[]>([])

  useEffect(() => {
    api.get<any[]>('/instagram/accounts').then((accs) => {
      setAccounts(accs)
      if (accs[0]) setAccountId(accs[0]._id)
    })
    if (!isNew) {
      api.get<any>(`/flows/${id}`).then((flow) => {
        setNombre(flow.nombre)
        // Migrar replyText string → replyTexts array
        const t = flow.trigger ?? {}
        if (t.replyText && !t.replyTexts) t.replyTexts = [t.replyText]
        if (!t.replyTexts) t.replyTexts = ['']
        setTrigger(t)
        setAccountId(flow.accountId)
        setActivo(flow.activo ?? false)
        setNodes(flow.nodes ?? [])
        setEdges(flow.edges ?? [])
      })
    } else {
      setNodes([{ id: 'trigger-1', type: 'trigger', position: { x: 260, y: 100 }, data: { tipo: 'keyword_dm', keyword: '' } }])
    }
  }, [id])

  useEffect(() => {
    setNodes((nds) => nds.map((n) => n.type === 'trigger' ? { ...n, data: { ...trigger } } : n))
  }, [trigger])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  )

  function addNode(type: string) {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: 220 + Math.random() * 60, y: 180 + nodes.length * 110 },
      data: type === 'sendDM' ? { text: '' }
          : type === 'sendDMButton' ? { text: '', buttonLabel: 'Obtener el link' }
          : type === 'collectInput' ? { text: '', field: 'respuesta', validate: '', errorText: '' }
          : type === 'tagContact' ? { tag: '' }
          : { delayMs: 60000 },
    }
    setNodes((nds) => [...nds, newNode])
  }

  function updateNodeData(nodeId: string, data: Record<string, unknown>) {
    setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n))
  }

  async function save() {
    setSaveState('saving')
    try {
      const payload = { accountId, nombre, trigger, nodes, edges, activo }
      if (isNew) {
        const flow = await api.post<any>('/flows', payload)
        setSaveState('saved')
        setTimeout(() => navigate(`/flows/${flow._id}`, { replace: true }), 900)
      } else {
        await api.put(`/flows/${id}`, payload)
        setSaveState('saved')
        setTimeout(() => setSaveState('idle'), 2000)
      }
    } catch {
      setSaveState('error')
      setTimeout(() => setSaveState('idle'), 2500)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#F8FAFC', fontFamily: 'Inter, -apple-system, sans-serif' }}>

      {/* ── Topbar ── */}
      <header style={{
        height: 52, background: '#FFFFFF', borderBottom: '1px solid #E2E8F0',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12,
        flexShrink: 0, zIndex: 10,
      }}>
        <button onClick={() => navigate('/flows')} style={btnGhost}>
          <ArrowLeftIcon width={15} /> Volver
        </button>

        <div style={{ width: 1, height: 20, background: '#E2E8F0', margin: '0 4px' }} />

        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={{
            border: 'none', outline: 'none', fontSize: 14, fontWeight: 600,
            color: '#0F172A', background: 'transparent', fontFamily: 'inherit',
            width: 220,
          }}
        />

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Toggle activo */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', userSelect: 'none' }}>
            <div
              onClick={() => setActivo((v) => !v)}
              style={{
                width: 36, height: 20, borderRadius: 999,
                background: activo ? 'linear-gradient(135deg,#FD5256,#FA8400)' : '#E2E8F0',
                position: 'relative', transition: 'background 0.2s', cursor: 'pointer',
              }}
            >
              <div style={{
                position: 'absolute', top: 2, left: activo ? 18 : 2,
                width: 16, height: 16, borderRadius: '50%', background: '#fff',
                transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
              }} />
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: activo ? '#0F172A' : '#94A3B8' }}>
              {activo ? 'Activo' : 'Pausado'}
            </span>
          </label>

          <button onClick={save} disabled={saveState === 'saving'} style={
            saveState === 'saved' ? btnSaved :
            saveState === 'error' ? btnError :
            btnSave
          }>
            {saveState === 'saved'   ? <><CheckIcon width={14} /> Guardado</> :
             saveState === 'saving'  ? 'Guardando...' :
             saveState === 'error'   ? 'Error al guardar' :
             'Guardar flujo'}
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Panel izquierdo ── */}
        <aside style={{
          width: 232, background: '#FFFFFF', borderRight: '1px solid #E2E8F0',
          display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto',
        }}>
          {/* Disparador */}
          <section style={sectionStyle}>
            <div style={sectionHeader}>
              <BoltIcon width={13} style={{ color: '#FD5256' }} />
              <span>Disparador</span>
            </div>
            <label style={labelStyle}>Cuenta</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              style={inputStyle}
            >
              {accounts.map(a => <option key={a._id} value={a._id}>@{a.username}</option>)}
            </select>
            <select
              value={trigger.tipo}
              onChange={(e) => setTrigger({ ...trigger, tipo: e.target.value })}
              style={inputStyle}
            >
              <option value="keyword_dm">Keyword en DM</option>
              <option value="first_message">Primer mensaje</option>
              <option value="keyword_comment">Keyword en comentario</option>
            </select>
            {trigger.tipo.includes('keyword') && (
              <>
                <label style={labelStyle}>Palabras clave <span style={{ color: '#94A3B8' }}>(separadas por coma)</span></label>
                <input
                  placeholder="ej: precio, info, diagnóstico"
                  value={trigger.keyword}
                  onChange={(e) => setTrigger({ ...trigger, keyword: e.target.value })}
                  style={inputStyle}
                />
              </>
            )}
            {trigger.tipo === 'keyword_comment' && (
              <>
                <label style={labelStyle}>Servicio</label>
                <select
                  value={(trigger as any).servicio ?? ''}
                  onChange={(e) => setTrigger({ ...trigger, servicio: e.target.value } as any)}
                  style={inputStyle}
                >
                  <option value="">Sin especificar</option>
                  <option value="digital">digital (mellamowalter)</option>
                  <option value="ambiental">ambiental (ensustenta)</option>
                </select>
                <label style={labelStyle}>Post ID <span style={{ color: '#94A3B8' }}>(vacío = todos)</span></label>
                <input
                  placeholder="Dejar vacío para cualquier post"
                  value={trigger.postId}
                  onChange={(e) => setTrigger({ ...trigger, postId: e.target.value })}
                  style={inputStyle}
                />
                <label style={labelStyle}>
                  Respuestas al comentario{' '}
                  <span style={{ color: '#94A3B8' }}>(se elige una al azar)</span>
                </label>
                {(trigger.replyTexts ?? ['']).map((rt: string, i: number) => (
                  <div key={i} style={{ display: 'flex', gap: 5 }}>
                    <textarea
                      rows={2}
                      placeholder="ej: ¡Gracias! Te enviamos info por DM 📩"
                      value={rt}
                      onChange={(e) => {
                        const next = [...(trigger.replyTexts ?? [''])]
                        next[i] = e.target.value
                        setTrigger({ ...trigger, replyTexts: next })
                      }}
                      style={{ ...inputStyle, resize: 'vertical', flex: 1 }}
                    />
                    {(trigger.replyTexts ?? ['']).length > 1 && (
                      <button
                        onClick={() => {
                          const next = (trigger.replyTexts ?? ['']).filter((_: string, j: number) => j !== i)
                          setTrigger({ ...trigger, replyTexts: next })
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 16, padding: '0 4px' }}
                      >✕</button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => setTrigger({ ...trigger, replyTexts: [...(trigger.replyTexts ?? ['']), ''] })}
                  style={{ ...btnGhost, fontSize: 12, padding: '4px 10px', alignSelf: 'flex-start' }}
                >+ Agregar variante</button>
              </>
            )}
          </section>

          <div style={{ height: 1, background: '#F1F5F9' }} />

          {/* Paleta de nodos */}
          <section style={sectionStyle}>
            <div style={sectionHeader}>
              <span>Agregar paso</span>
            </div>
            {NODE_PALETTE.map((n) => (
              <button
                key={n.type}
                onClick={() => addNode(n.type)}
                style={{ ...paletteBtn, background: n.bg, borderColor: 'transparent', color: n.color }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = n.color }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'transparent' }}
              >
                <n.Icon width={15} />
                {n.label}
              </button>
            ))}
          </section>
        </aside>

        {/* ── Canvas ── */}
        <div style={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            onPaneClick={() => setSelectedId(null)}
            nodeTypes={nodeTypes}
            fitView
            colorMode="light"
          >
            <Background color="#CBD5E1" gap={20} />
            <Controls />
            <MiniMap nodeColor="#FD5256" maskColor="rgba(248,250,252,0.85)" />
          </ReactFlow>
        </div>

        {/* ── Drawer derecho ── */}
        <aside style={{
          width: selected ? 272 : 0,
          background: '#FFFFFF',
          borderLeft: selected ? '1px solid #E2E8F0' : 'none',
          flexShrink: 0,
          overflow: 'hidden',
          transition: 'width 0.22s cubic-bezier(0.16,1,0.3,1)',
        }}>
          {selected && (
            <NodePanel
              node={selected}
              onChange={(data) => updateNodeData(selected.id, data)}
              onClose={() => setSelectedId(null)}
            />
          )}
        </aside>

      </div>
    </div>
  )
}

const labelStyle: React.CSSProperties = { color: '#64748B', fontSize: 11, fontWeight: 500, letterSpacing: '0.02em', textTransform: 'uppercase' }
const inputStyle: React.CSSProperties = {
  background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0F172A',
  padding: '8px 10px', borderRadius: 7, fontSize: 13, outline: 'none', width: '100%',
  fontFamily: 'Inter, -apple-system, sans-serif',
}
const sectionStyle: React.CSSProperties = { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }
const sectionHeader: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 5, color: '#64748B', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 2 }
const paletteBtn: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px',
  borderRadius: 8, border: '1px solid', cursor: 'pointer', fontSize: 13,
  fontWeight: 500, fontFamily: 'Inter, -apple-system, sans-serif',
  transition: 'border-color 0.15s, transform 0.1s',
  textAlign: 'left',
}
const btnGhost: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  background: 'none', border: '1px solid #E2E8F0', color: '#64748B',
  padding: '6px 12px', borderRadius: 7, cursor: 'pointer', fontSize: 13,
  fontFamily: 'Inter, -apple-system, sans-serif', fontWeight: 500,
  transition: 'color 0.15s, border-color 0.15s',
}
const btnSave: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  background: 'linear-gradient(135deg,#FD5256,#FA8400)',
  color: '#fff', border: 'none', padding: '7px 16px', borderRadius: 7,
  cursor: 'pointer', fontWeight: 600, fontSize: 13,
  fontFamily: 'Inter, -apple-system, sans-serif',
}
const btnSaved: React.CSSProperties = { ...btnSave, background: '#16a34a' }
const btnError: React.CSSProperties = { ...btnSave, background: '#dc2626' }
