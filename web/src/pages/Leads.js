import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
const ETAPA_LABEL = {
    comento: 'Comentó',
    dm_enviado: 'DM enviado',
    respondio: 'Respondió',
    correo_capturado: 'Correo ✓',
    agendo: 'Agendó',
    pago: 'Pagó',
};
const ETAPA_COLOR = {
    comento: '#94A3B8',
    dm_enviado: '#60A5FA',
    respondio: '#A78BFA',
    correo_capturado: '#34D399',
    agendo: '#FBBF24',
    pago: '#10B981',
};
export default function Leads() {
    const [leads, setLeads] = useState([]);
    const [stats, setStats] = useState({});
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState({ cuenta: '', servicio: '', etapa: '', mediaId: '' });
    const [loading, setLoading] = useState(false);
    async function deleteLead(id) {
        if (!confirm('¿Eliminar este lead?'))
            return;
        await api.del(`/leads/${id}`);
        setLeads(prev => prev.filter(l => l._id !== id));
        setTotal(prev => prev - 1);
    }
    async function load() {
        setLoading(true);
        const params = new URLSearchParams();
        if (filters.cuenta)
            params.set('cuenta', filters.cuenta);
        if (filters.servicio)
            params.set('servicio', filters.servicio);
        if (filters.etapa)
            params.set('etapa', filters.etapa);
        if (filters.mediaId)
            params.set('mediaId', filters.mediaId);
        const [res, s] = await Promise.all([
            api.get(`/leads?${params}`),
            api.get(`/leads/stats?${params}`),
        ]);
        setLeads(res.leads);
        setTotal(res.total);
        setStats(s);
        setLoading(false);
    }
    useEffect(() => { load(); }, [filters]);
    function exportCsv() {
        const params = new URLSearchParams();
        if (filters.cuenta)
            params.set('cuenta', filters.cuenta);
        if (filters.servicio)
            params.set('servicio', filters.servicio);
        if (filters.etapa)
            params.set('etapa', filters.etapa);
        if (filters.mediaId)
            params.set('mediaId', filters.mediaId);
        const token = localStorage.getItem('token') ?? '';
        const base = import.meta.env.VITE_API_URL ?? '/api';
        const url = `${base}/leads/export.csv?${params}`;
        // Fetch con auth header y disparar descarga
        fetch(url, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.blob())
            .then(blob => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'leads.csv';
            a.click();
        });
    }
    const f = filters;
    const set = (k) => (e) => setFilters(prev => ({ ...prev, [k]: e.target.value }));
    const statsEntries = Object.entries(stats);
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 20 }, children: [statsEntries.length > 0 && (_jsx("div", { style: { display: 'flex', gap: 12, flexWrap: 'wrap' }, children: statsEntries.map(([mediaId, s]) => (_jsxs("div", { style: statCard, children: [_jsx("div", { style: statReel, children: mediaId || '—' }), _jsxs("div", { style: statRow, children: [_jsx("span", { style: statNum, children: s.comentarios }), _jsx("span", { style: statLbl, children: "comentarios" })] }), _jsxs("div", { style: statRow, children: [_jsx("span", { style: statNum, children: s.dms }), _jsx("span", { style: statLbl, children: "DMs" })] }), _jsxs("div", { style: statRow, children: [_jsx("span", { style: { ...statNum, color: '#34D399' }, children: s.correos }), _jsx("span", { style: statLbl, children: "correos" })] })] }, mediaId))) })), _jsxs("div", { style: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }, children: [_jsxs("select", { value: f.cuenta, onChange: set('cuenta'), style: sel, children: [_jsx("option", { value: "", children: "Todas las cuentas" }), _jsx("option", { value: "mellamowalter", children: "mellamowalter" }), _jsx("option", { value: "ensustenta", children: "ensustenta" })] }), _jsxs("select", { value: f.servicio, onChange: set('servicio'), style: sel, children: [_jsx("option", { value: "", children: "Todos los servicios" }), _jsx("option", { value: "digital", children: "digital" }), _jsx("option", { value: "ambiental", children: "ambiental" })] }), _jsxs("select", { value: f.etapa, onChange: set('etapa'), style: sel, children: [_jsx("option", { value: "", children: "Todas las etapas" }), Object.entries(ETAPA_LABEL).map(([v, l]) => _jsx("option", { value: v, children: l }, v))] }), _jsx("input", { value: f.mediaId, onChange: set('mediaId'), placeholder: "Filtrar por reel ID", style: { ...sel, width: 180 } }), _jsx("button", { onClick: exportCsv, style: btnExport, children: "Exportar CSV" }), _jsxs("span", { style: { marginLeft: 'auto', fontSize: 12, color: '#94A3B8' }, children: [total, " leads"] })] }), _jsx("div", { style: { overflowX: 'auto' }, children: _jsxs("table", { style: table, children: [_jsx("thead", { children: _jsx("tr", { children: ['Usuario', 'Cuenta', 'Servicio', 'Keyword', 'Reel', 'Etapa', 'Correo', 'Respuesta', 'Fecha', ''].map(h => (_jsx("th", { style: th, children: h }, h))) }) }), _jsx("tbody", { children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: 9, style: { textAlign: 'center', padding: 24, color: '#94A3B8', fontSize: 13 }, children: "Cargando..." }) })) : leads.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 9, style: { textAlign: 'center', padding: 24, color: '#94A3B8', fontSize: 13 }, children: "Sin leads con estos filtros" }) })) : leads.map(l => (_jsxs("tr", { style: { opacity: l.optOut ? 0.4 : 1 }, children: [_jsx("td", { style: td, children: _jsxs("span", { style: username, children: ["@", l.igUsername || l.igUserId] }) }), _jsx("td", { style: td, children: l.cuenta || '—' }), _jsx("td", { style: td, children: l.servicio || '—' }), _jsx("td", { style: td, children: _jsx("code", { style: keyword, children: l.palabraClave }) }), _jsx("td", { style: td, children: _jsx("code", { style: keyword, children: l.mediaId?.slice(-6) || '—' }) }), _jsx("td", { style: td, children: _jsx("span", { style: { ...badge, background: ETAPA_COLOR[l.etapa] + '22', color: ETAPA_COLOR[l.etapa] }, children: ETAPA_LABEL[l.etapa] ?? l.etapa }) }), _jsx("td", { style: td, children: l.correo || _jsx("span", { style: { color: '#94A3B8' }, children: "\u2014" }) }), _jsx("td", { style: { ...td, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, title: l.respuestaCalificadora, children: l.respuestaCalificadora || _jsx("span", { style: { color: '#94A3B8' }, children: "\u2014" }) }), _jsx("td", { style: { ...td, whiteSpace: 'nowrap', color: '#94A3B8' }, children: new Date(l.createdAt).toLocaleDateString('es-CL') }), _jsx("td", { style: td, children: _jsx("button", { onClick: () => deleteLead(l._id), title: "Eliminar lead", style: btnDel, children: "\u2715" }) })] }, l._id))) })] }) })] }));
}
const statCard = {
    background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10,
    padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 160,
};
const statReel = { fontSize: 10, color: '#94A3B8', fontFamily: 'monospace', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const statRow = { display: 'flex', alignItems: 'baseline', gap: 6 };
const statNum = { fontSize: 20, fontWeight: 700, color: '#0F172A' };
const statLbl = { fontSize: 11, color: '#94A3B8' };
const sel = {
    padding: '7px 10px', borderRadius: 8, border: '1px solid #E2E8F0',
    background: '#F8FAFC', fontSize: 12, color: '#0F172A', outline: 'none',
};
const btnExport = {
    padding: '7px 14px', borderRadius: 8, border: '1px solid #E2E8F0',
    background: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#475569',
};
const table = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
const th = { textAlign: 'left', padding: '8px 12px', fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' };
const td = { padding: '10px 12px', borderBottom: '1px solid #F1F5F9', color: '#334155', verticalAlign: 'middle' };
const username = { fontWeight: 600, color: '#0F172A' };
const keyword = { background: '#F1F5F9', padding: '2px 6px', borderRadius: 4, fontSize: 11 };
const badge = { padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600 };
const btnDel = { background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', fontSize: 13, padding: '2px 6px', borderRadius: 4, lineHeight: 1 };
