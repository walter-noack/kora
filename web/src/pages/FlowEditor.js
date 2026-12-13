import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReactFlow, Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState, } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeftIcon, ChatBubbleLeftIcon, TagIcon, ClockIcon, BoltIcon, CheckIcon, CursorArrowRaysIcon, } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { NodePanel } from '../components/NodePanel';
import { TriggerNode, SendDMNode, SendDMButtonNode, TagNode, WaitNode, CollectInputNode } from '../components/FlowNodes';
const nodeTypes = { trigger: TriggerNode, sendDM: SendDMNode, sendDMButton: SendDMButtonNode, tagContact: TagNode, wait: WaitNode, collectInput: CollectInputNode };
const NODE_PALETTE = [
    { type: 'sendDM', label: 'Enviar DM', Icon: ChatBubbleLeftIcon, color: '#FA8400', bg: 'rgba(250,132,0,0.07)' },
    { type: 'collectInput', label: 'Pedir respuesta', Icon: CursorArrowRaysIcon, color: '#0EA5E9', bg: 'rgba(14,165,233,0.07)' },
    { type: 'sendDMButton', label: 'Botón respuesta', Icon: CursorArrowRaysIcon, color: '#7C3AED', bg: 'rgba(124,58,237,0.07)' },
    { type: 'tagContact', label: 'Etiquetar', Icon: TagIcon, color: '#FD5256', bg: 'rgba(253,82,86,0.07)' },
    { type: 'wait', label: 'Esperar', Icon: ClockIcon, color: '#64748B', bg: 'rgba(100,116,139,0.07)' },
];
export default function FlowEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'new';
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [nombre, setNombre] = useState('Nuevo flujo');
    const [trigger, setTrigger] = useState({ tipo: 'keyword_dm', keyword: '', postId: '', replyTexts: [''], servicio: '' });
    const [selectedId, setSelectedId] = useState(null);
    const selected = nodes.find((n) => n.id === selectedId) ?? null;
    const [saveState, setSaveState] = useState('idle');
    const [activo, setActivo] = useState(false);
    const [accountId, setAccountId] = useState('');
    const [accounts, setAccounts] = useState([]);
    useEffect(() => {
        api.get('/instagram/accounts').then((accs) => {
            setAccounts(accs);
            if (accs[0])
                setAccountId(accs[0]._id);
        });
        if (!isNew) {
            api.get(`/flows/${id}`).then((flow) => {
                setNombre(flow.nombre);
                // Migrar replyText string → replyTexts array
                const t = flow.trigger ?? {};
                if (t.replyText && !t.replyTexts)
                    t.replyTexts = [t.replyText];
                if (!t.replyTexts)
                    t.replyTexts = [''];
                setTrigger(t);
                setAccountId(flow.accountId);
                setActivo(flow.activo ?? false);
                setNodes(flow.nodes ?? []);
                setEdges(flow.edges ?? []);
            });
        }
        else {
            setNodes([{ id: 'trigger-1', type: 'trigger', position: { x: 260, y: 100 }, data: { tipo: 'keyword_dm', keyword: '' } }]);
        }
    }, [id]);
    useEffect(() => {
        setNodes((nds) => nds.map((n) => n.type === 'trigger' ? { ...n, data: { ...trigger } } : n));
    }, [trigger]);
    const onConnect = useCallback((params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)), [setEdges]);
    function addNode(type) {
        const newNode = {
            id: `${type}-${Date.now()}`,
            type,
            position: { x: 220 + Math.random() * 60, y: 180 + nodes.length * 110 },
            data: type === 'sendDM' ? { text: '' }
                : type === 'sendDMButton' ? { text: '', buttonLabel: 'Obtener el link' }
                    : type === 'collectInput' ? { text: '', field: 'respuesta', validate: '', errorText: '' }
                        : type === 'tagContact' ? { tag: '' }
                            : { delayMs: 60000 },
        };
        setNodes((nds) => [...nds, newNode]);
    }
    function updateNodeData(nodeId, data) {
        setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n));
    }
    async function save() {
        setSaveState('saving');
        try {
            const payload = { accountId, nombre, trigger, nodes, edges, activo };
            if (isNew) {
                const flow = await api.post('/flows', payload);
                setSaveState('saved');
                setTimeout(() => navigate(`/flows/${flow._id}`, { replace: true }), 900);
            }
            else {
                await api.put(`/flows/${id}`, payload);
                setSaveState('saved');
                setTimeout(() => setSaveState('idle'), 2000);
            }
        }
        catch {
            setSaveState('error');
            setTimeout(() => setSaveState('idle'), 2500);
        }
    }
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#F8FAFC', fontFamily: 'Inter, -apple-system, sans-serif' }, children: [_jsxs("header", { style: {
                    height: 52, background: '#FFFFFF', borderBottom: '1px solid #E2E8F0',
                    display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12,
                    flexShrink: 0, zIndex: 10,
                }, children: [_jsxs("button", { onClick: () => navigate('/flows'), style: btnGhost, children: [_jsx(ArrowLeftIcon, { width: 15 }), " Volver"] }), _jsx("div", { style: { width: 1, height: 20, background: '#E2E8F0', margin: '0 4px' } }), _jsx("input", { value: nombre, onChange: (e) => setNombre(e.target.value), style: {
                            border: 'none', outline: 'none', fontSize: 14, fontWeight: 600,
                            color: '#0F172A', background: 'transparent', fontFamily: 'inherit',
                            width: 220,
                        } }), _jsxs("div", { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsxs("label", { style: { display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', userSelect: 'none' }, children: [_jsx("div", { onClick: () => setActivo((v) => !v), style: {
                                            width: 36, height: 20, borderRadius: 999,
                                            background: activo ? 'linear-gradient(135deg,#FD5256,#FA8400)' : '#E2E8F0',
                                            position: 'relative', transition: 'background 0.2s', cursor: 'pointer',
                                        }, children: _jsx("div", { style: {
                                                position: 'absolute', top: 2, left: activo ? 18 : 2,
                                                width: 16, height: 16, borderRadius: '50%', background: '#fff',
                                                transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                                            } }) }), _jsx("span", { style: { fontSize: 12.5, fontWeight: 500, color: activo ? '#0F172A' : '#94A3B8' }, children: activo ? 'Activo' : 'Pausado' })] }), _jsx("button", { onClick: save, disabled: saveState === 'saving', style: saveState === 'saved' ? btnSaved :
                                    saveState === 'error' ? btnError :
                                        btnSave, children: saveState === 'saved' ? _jsxs(_Fragment, { children: [_jsx(CheckIcon, { width: 14 }), " Guardado"] }) :
                                    saveState === 'saving' ? 'Guardando...' :
                                        saveState === 'error' ? 'Error al guardar' :
                                            'Guardar flujo' })] })] }), _jsxs("div", { style: { display: 'flex', flex: 1, overflow: 'hidden' }, children: [_jsxs("aside", { style: {
                            width: 232, background: '#FFFFFF', borderRight: '1px solid #E2E8F0',
                            display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto',
                        }, children: [_jsxs("section", { style: sectionStyle, children: [_jsxs("div", { style: sectionHeader, children: [_jsx(BoltIcon, { width: 13, style: { color: '#FD5256' } }), _jsx("span", { children: "Disparador" })] }), _jsx("label", { style: labelStyle, children: "Cuenta" }), _jsx("select", { value: accountId, onChange: (e) => setAccountId(e.target.value), style: inputStyle, children: accounts.map(a => _jsxs("option", { value: a._id, children: ["@", a.username] }, a._id)) }), _jsxs("select", { value: trigger.tipo, onChange: (e) => setTrigger({ ...trigger, tipo: e.target.value }), style: inputStyle, children: [_jsx("option", { value: "keyword_dm", children: "Keyword en DM" }), _jsx("option", { value: "first_message", children: "Primer mensaje" }), _jsx("option", { value: "keyword_comment", children: "Keyword en comentario" })] }), trigger.tipo.includes('keyword') && (_jsxs(_Fragment, { children: [_jsxs("label", { style: labelStyle, children: ["Palabras clave ", _jsx("span", { style: { color: '#94A3B8' }, children: "(separadas por coma)" })] }), _jsx("input", { placeholder: "ej: precio, info, diagn\u00F3stico", value: trigger.keyword, onChange: (e) => setTrigger({ ...trigger, keyword: e.target.value }), style: inputStyle })] })), trigger.tipo === 'keyword_comment' && (_jsxs(_Fragment, { children: [_jsx("label", { style: labelStyle, children: "Servicio" }), _jsxs("select", { value: trigger.servicio ?? '', onChange: (e) => setTrigger({ ...trigger, servicio: e.target.value }), style: inputStyle, children: [_jsx("option", { value: "", children: "Sin especificar" }), _jsx("option", { value: "digital", children: "digital (mellamowalter)" }), _jsx("option", { value: "ambiental", children: "ambiental (ensustenta)" })] }), _jsxs("label", { style: labelStyle, children: ["Post ID ", _jsx("span", { style: { color: '#94A3B8' }, children: "(vac\u00EDo = todos)" })] }), _jsx("input", { placeholder: "Dejar vac\u00EDo para cualquier post", value: trigger.postId, onChange: (e) => setTrigger({ ...trigger, postId: e.target.value }), style: inputStyle }), _jsxs("label", { style: labelStyle, children: ["Respuestas al comentario", ' ', _jsx("span", { style: { color: '#94A3B8' }, children: "(se elige una al azar)" })] }), (trigger.replyTexts ?? ['']).map((rt, i) => (_jsxs("div", { style: { display: 'flex', gap: 5 }, children: [_jsx("textarea", { rows: 2, placeholder: "ej: \u00A1Gracias! Te enviamos info por DM \uD83D\uDCE9", value: rt, onChange: (e) => {
                                                            const next = [...(trigger.replyTexts ?? [''])];
                                                            next[i] = e.target.value;
                                                            setTrigger({ ...trigger, replyTexts: next });
                                                        }, style: { ...inputStyle, resize: 'vertical', flex: 1 } }), (trigger.replyTexts ?? ['']).length > 1 && (_jsx("button", { onClick: () => {
                                                            const next = (trigger.replyTexts ?? ['']).filter((_, j) => j !== i);
                                                            setTrigger({ ...trigger, replyTexts: next });
                                                        }, style: { background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 16, padding: '0 4px' }, children: "\u2715" }))] }, i))), _jsx("button", { onClick: () => setTrigger({ ...trigger, replyTexts: [...(trigger.replyTexts ?? ['']), ''] }), style: { ...btnGhost, fontSize: 12, padding: '4px 10px', alignSelf: 'flex-start' }, children: "+ Agregar variante" })] }))] }), _jsx("div", { style: { height: 1, background: '#F1F5F9' } }), _jsxs("section", { style: sectionStyle, children: [_jsx("div", { style: sectionHeader, children: _jsx("span", { children: "Agregar paso" }) }), NODE_PALETTE.map((n) => (_jsxs("button", { onClick: () => addNode(n.type), style: { ...paletteBtn, background: n.bg, borderColor: 'transparent', color: n.color }, onMouseEnter: (e) => { e.currentTarget.style.borderColor = n.color; }, onMouseLeave: (e) => { e.currentTarget.style.borderColor = 'transparent'; }, children: [_jsx(n.Icon, { width: 15 }), n.label] }, n.type)))] })] }), _jsx("div", { style: { flex: 1, position: 'relative' }, children: _jsxs(ReactFlow, { nodes: nodes, edges: edges, onNodesChange: onNodesChange, onEdgesChange: onEdgesChange, onConnect: onConnect, onNodeClick: (_, node) => setSelectedId(node.id), onPaneClick: () => setSelectedId(null), nodeTypes: nodeTypes, fitView: true, colorMode: "light", children: [_jsx(Background, { color: "#CBD5E1", gap: 20 }), _jsx(Controls, {}), _jsx(MiniMap, { nodeColor: "#FD5256", maskColor: "rgba(248,250,252,0.85)" })] }) }), _jsx("aside", { style: {
                            width: selected ? 272 : 0,
                            background: '#FFFFFF',
                            borderLeft: selected ? '1px solid #E2E8F0' : 'none',
                            flexShrink: 0,
                            overflow: 'hidden',
                            transition: 'width 0.22s cubic-bezier(0.16,1,0.3,1)',
                        }, children: selected && (_jsx(NodePanel, { node: selected, onChange: (data) => updateNodeData(selected.id, data), onClose: () => setSelectedId(null) })) })] })] }));
}
const labelStyle = { color: '#64748B', fontSize: 11, fontWeight: 500, letterSpacing: '0.02em', textTransform: 'uppercase' };
const inputStyle = {
    background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0F172A',
    padding: '8px 10px', borderRadius: 7, fontSize: 13, outline: 'none', width: '100%',
    fontFamily: 'Inter, -apple-system, sans-serif',
};
const sectionStyle = { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 };
const sectionHeader = { display: 'flex', alignItems: 'center', gap: 5, color: '#64748B', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 2 };
const paletteBtn = {
    display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px',
    borderRadius: 8, border: '1px solid', cursor: 'pointer', fontSize: 13,
    fontWeight: 500, fontFamily: 'Inter, -apple-system, sans-serif',
    transition: 'border-color 0.15s, transform 0.1s',
    textAlign: 'left',
};
const btnGhost = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'none', border: '1px solid #E2E8F0', color: '#64748B',
    padding: '6px 12px', borderRadius: 7, cursor: 'pointer', fontSize: 13,
    fontFamily: 'Inter, -apple-system, sans-serif', fontWeight: 500,
    transition: 'color 0.15s, border-color 0.15s',
};
const btnSave = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'linear-gradient(135deg,#FD5256,#FA8400)',
    color: '#fff', border: 'none', padding: '7px 16px', borderRadius: 7,
    cursor: 'pointer', fontWeight: 600, fontSize: 13,
    fontFamily: 'Inter, -apple-system, sans-serif',
};
const btnSaved = { ...btnSave, background: '#16a34a' };
const btnError = { ...btnSave, background: '#dc2626' };
