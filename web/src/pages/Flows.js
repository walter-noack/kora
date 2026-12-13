import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircleIcon, PencilSquareIcon, BoltIcon, PauseCircleIcon, TrashIcon, DocumentDuplicateIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { acctBadgeStyle } from '../lib/accountColors';
export default function Flows() {
    const [flows, setFlows] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [dupModal, setDupModal] = useState(null);
    const [dupAccountId, setDupAccountId] = useState('');
    useEffect(() => {
        api.get('/flows').then(setFlows).catch(console.error);
        api.get('/instagram/accounts').then(setAccounts).catch(console.error);
    }, []);
    async function toggle(id, activo) {
        await api.put(`/flows/${id}`, { activo: !activo });
        setFlows((prev) => prev.map((f) => f._id === id ? { ...f, activo: !activo } : f));
    }
    async function openDupModal(f) {
        const full = await api.get(`/flows/${f._id}`);
        setDupAccountId(f.accountId);
        setDupModal({ flow: f, full });
    }
    async function confirmDuplicate() {
        if (!dupModal)
            return;
        const { flow: f, full } = dupModal;
        const targetAccount = accounts.find(a => a._id === dupAccountId);
        const copy = await api.post('/flows', {
            nombre: `${f.nombre} (copia)`,
            accountId: dupAccountId,
            trigger: full.trigger,
            activo: false,
            nodes: full.nodes ?? [],
            edges: full.edges ?? [],
        });
        setFlows(prev => [{ ...copy, cuentaUsername: targetAccount?.username ?? '' }, ...prev]);
        setDupModal(null);
    }
    async function deleteFlow(id, nombre) {
        if (!confirm(`¿Eliminar el flujo "${nombre}"? Esta acción no se puede deshacer.`))
            return;
        await api.del(`/flows/${id}`);
        setFlows((prev) => prev.filter((f) => f._id !== id));
    }
    // Agrupar por cuenta
    const grupos = flows.reduce((acc, f) => {
        const key = f.cuentaUsername || 'Sin cuenta';
        if (!acc[key])
            acc[key] = [];
        acc[key].push(f);
        return acc;
    }, {});
    return (_jsxs("div", { className: "page", children: [_jsxs("header", { className: "page-header", children: [_jsx("h2", { children: "Flujos" }), _jsxs(Link, { to: "/flows/new", className: "btn-primary", style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(PlusCircleIcon, { width: 16, height: 16 }), " Nuevo flujo"] })] }), flows.length === 0 ? (_jsx("p", { className: "empty", children: "No hay flujos a\u00FAn." })) : (Object.entries(grupos).map(([cuenta, grupo]) => (_jsxs("div", { style: { marginBottom: 28 }, children: [_jsxs("div", { style: { ...groupHeader, ...acctBadgeStyle(cuenta), padding: '4px 10px', display: 'inline-flex', borderBottom: 'none', marginBottom: 10 }, children: ["@", cuenta] }), _jsx("ul", { className: "flow-list", style: { marginTop: 0 }, children: grupo.map((f) => (_jsxs("li", { className: "flow-item", children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("span", { className: f.activo ? 'badge-live' : 'badge-paused', children: f.activo ? 'LIVE' : 'PAUSA' }), _jsxs("div", { children: [_jsx("strong", { style: { fontSize: '0.9rem' }, children: f.nombre }), _jsx("div", { className: "trigger-label", children: f.trigger.tipo === 'keyword_comment'
                                                        ? `Comentario · "${f.trigger.keyword}"`
                                                        : f.trigger.tipo === 'keyword_dm'
                                                            ? `DM · "${f.trigger.keyword}"`
                                                            : f.trigger.tipo })] })] }), _jsxs("div", { className: "flow-actions", children: [_jsxs(Link, { to: `/flows/${f._id}`, className: "btn-ghost", style: { display: 'flex', alignItems: 'center', gap: 5 }, children: [_jsx(PencilSquareIcon, { width: 15, height: 15 }), " Editar"] }), _jsx("button", { className: `toggle ${f.activo ? 'on' : 'off'}`, onClick: () => toggle(f._id, f.activo), style: { display: 'flex', alignItems: 'center', gap: 5 }, children: f.activo
                                                ? _jsxs(_Fragment, { children: [_jsx(PauseCircleIcon, { width: 14, height: 14 }), " Pausar"] })
                                                : _jsxs(_Fragment, { children: [_jsx(BoltIcon, { width: 14, height: 14 }), " Activar"] }) }), _jsx("button", { onClick: () => openDupModal(f), title: "Duplicar flujo", style: btnDel, children: _jsx(DocumentDuplicateIcon, { width: 14, height: 14 }) }), _jsx("button", { onClick: () => deleteFlow(f._id, f.nombre), title: "Eliminar flujo", style: { ...btnDel, color: '#FCA5A5' }, children: _jsx(TrashIcon, { width: 14, height: 14 }) })] })] }, f._id))) })] }, cuenta)))), dupModal && (_jsx("div", { style: overlay, onClick: () => setDupModal(null), children: _jsxs("div", { style: modal, onClick: e => e.stopPropagation(), children: [_jsxs("h3", { style: { margin: '0 0 16px', fontSize: 15 }, children: ["Duplicar \"", dupModal.flow.nombre, "\""] }), _jsx("label", { style: { fontSize: 12, color: '#64748B', display: 'block', marginBottom: 6 }, children: "Asociar a cuenta" }), _jsx("select", { value: dupAccountId, onChange: e => setDupAccountId(e.target.value), style: { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, marginBottom: 16 }, children: accounts.map(a => _jsxs("option", { value: a._id, children: ["@", a.username] }, a._id)) }), _jsxs("div", { style: { display: 'flex', gap: 8, justifyContent: 'flex-end' }, children: [_jsx("button", { onClick: () => setDupModal(null), style: btnCancel, children: "Cancelar" }), _jsx("button", { onClick: confirmDuplicate, className: "btn-primary", children: "Duplicar" })] })] }) }))] }));
}
const btnDel = {
    background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1',
    padding: '4px 6px', borderRadius: 4, display: 'flex', alignItems: 'center',
};
const overlay = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
};
const modal = {
    background: '#fff', borderRadius: 12, padding: 24, width: 320, boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
};
const btnCancel = {
    padding: '8px 16px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', fontSize: 13,
};
const groupHeader = {
    fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase',
    letterSpacing: '0.08em', padding: '0 0 8px 2px', borderBottom: '1px solid #F1F5F9',
    marginBottom: 8,
};
