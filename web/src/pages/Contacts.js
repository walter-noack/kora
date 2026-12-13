import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { UserCircleIcon, TagIcon, TrashIcon, NoSymbolIcon, MagnifyingGlassIcon, ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { acctBadgeStyle } from '../lib/accountColors';
export default function Contacts() {
    const [contacts, setContacts] = useState([]);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    function load(query = q) {
        setLoading(true);
        const params = query ? `?q=${encodeURIComponent(query)}` : '';
        api.get(`/contacts${params}`).then(r => { setContacts(r); setLoading(false); }).catch(() => setLoading(false));
    }
    useEffect(() => { load(); }, []);
    async function openDetail(id) {
        setDetailLoading(true);
        const data = await api.get(`/contacts/${id}`);
        setSelected(data);
        setDetailLoading(false);
    }
    async function deleteContact(id) {
        if (!confirm('¿Eliminar este contacto?'))
            return;
        await api.del(`/contacts/${id}`);
        setContacts(prev => prev.filter(c => c._id !== id));
        if (selected?._id === id)
            setSelected(null);
    }
    async function toggleOptOut(c) {
        const newVal = !c.optOut;
        await api.patch(`/contacts/${c._id}/optout`, { optOut: newVal });
        setContacts(prev => prev.map(x => x._id === c._id ? { ...x, optOut: newVal } : x));
        if (selected?._id === c._id)
            setSelected(s => s ? { ...s, optOut: newVal } : s);
    }
    const estadoColor = {
        listo: '#16a34a', error: '#dc2626', esperando: '#d97706', esperando_respuesta: '#d97706', corriendo: '#2563eb',
    };
    return (_jsxs("div", { className: "page", style: { display: 'flex', gap: 20, alignItems: 'flex-start' }, children: [_jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsxs("header", { className: "page-header", children: [_jsx("h2", { children: "Contactos" }), _jsx("span", { className: "count", children: contacts.length }), _jsxs("button", { onClick: () => load(), className: "btn-ghost", style: { display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }, disabled: loading, children: [_jsx(ArrowPathIcon, { width: 14, style: loading ? { animation: 'spin 1s linear infinite' } : {} }), " Actualizar"] })] }), _jsxs("div", { style: { position: 'relative', marginBottom: 12 }, children: [_jsx(MagnifyingGlassIcon, { width: 14, style: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' } }), _jsx("input", { value: q, onChange: e => setQ(e.target.value), onKeyDown: e => e.key === 'Enter' && load(q), placeholder: "Buscar por username\u2026", style: { width: '100%', padding: '8px 10px 8px 30px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, background: '#F8FAFC', boxSizing: 'border-box' } })] }), contacts.length === 0 ? (_jsx("p", { className: "empty", children: "Ning\u00FAn contacto a\u00FAn." })) : (_jsx("ul", { className: "contact-list", children: contacts.map((c) => (_jsxs("li", { className: "contact-item", onClick: () => openDetail(c._id), style: { cursor: 'pointer', opacity: c.optOut ? 0.5 : 1, background: selected?._id === c._id ? '#F8FAFC' : undefined }, children: [_jsx(UserCircleIcon, { width: 34, height: 34, style: { color: c.optOut ? '#CBD5E1' : 'var(--muted)', flexShrink: 0 } }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsxs("strong", { style: { fontSize: 13 }, children: ["@", c.username || c.igScopedId] }), c.cuentaUsername && _jsxs("span", { style: acctBadgeStyle(c.cuentaUsername), children: ["@", c.cuentaUsername] }), c.optOut && _jsx("span", { style: { fontSize: 10, fontWeight: 700, background: '#FEE2E2', color: '#DC2626', padding: '2px 7px', borderRadius: 4 }, children: "opt-out" })] }), c.tags?.length > 0 && (_jsxs("div", { className: "tags", style: { marginTop: 3 }, children: [_jsx(TagIcon, { width: 11, height: 11, style: { color: 'var(--orange)' } }), c.tags.map(t => _jsx("span", { className: "tag", children: t }, t))] }))] }), _jsxs("div", { style: { display: 'flex', gap: 4 }, onClick: e => e.stopPropagation(), children: [_jsx("button", { onClick: () => toggleOptOut(c), title: c.optOut ? 'Quitar opt-out' : 'Marcar opt-out', style: btnIcon, children: c.optOut ? _jsx(CheckCircleIcon, { width: 15, style: { color: '#16a34a' } }) : _jsx(NoSymbolIcon, { width: 15 }) }), _jsx("button", { onClick: () => deleteContact(c._id), title: "Eliminar", style: { ...btnIcon, color: '#FCA5A5' }, children: _jsx(TrashIcon, { width: 15 }) })] })] }, c._id))) }))] }), (selected || detailLoading) && (_jsx("div", { style: detailPanel, children: detailLoading ? (_jsx("div", { style: { padding: 24, color: '#94A3B8', fontSize: 13 }, children: "Cargando\u2026" })) : selected ? (_jsxs(_Fragment, { children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }, children: [_jsxs("div", { children: [_jsxs("div", { style: { fontWeight: 700, fontSize: 15 }, children: ["@", selected.username || selected.igScopedId] }), selected.cuentaUsername && _jsxs("div", { style: { ...acctBadgeStyle(selected.cuentaUsername), display: 'inline-block', marginTop: 4 }, children: ["@", selected.cuentaUsername] })] }), _jsx("button", { onClick: () => setSelected(null), style: { background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 18 }, children: "\u2715" })] }), _jsx("div", { style: { fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }, children: "Ejecuciones" }), selected.runs?.length === 0 ? (_jsx("p", { style: { fontSize: 12, color: '#94A3B8' }, children: "Sin ejecuciones." })) : (_jsx("ul", { style: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }, children: selected.runs?.map(r => (_jsxs("li", { style: { fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsx("span", { style: { fontWeight: 600 }, children: r.flowId?.nombre ?? '—' }), _jsx("span", { style: { color: estadoColor[r.estado] ?? '#64748B', fontWeight: 600, fontSize: 11 }, children: r.estado })] }, r._id))) }))] })) : null }))] }));
}
const btnIcon = {
    background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', padding: '4px', borderRadius: 4, display: 'flex', alignItems: 'center',
};
const detailPanel = {
    width: 280, flexShrink: 0, background: '#F8FAFC', border: '1px solid #E2E8F0',
    borderRadius: 12, padding: 20, position: 'sticky', top: 20,
};
