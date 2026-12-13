import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { CheckCircleIcon, ExclamationCircleIcon, ClockIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { acctBadgeStyle } from '../lib/accountColors';
export default function Logs() {
    const [runs, setRuns] = useState([]);
    const [loading, setLoading] = useState(false);
    function load() {
        setLoading(true);
        api.get('/runs').then(r => { setRuns(r); setLoading(false); }).catch(() => setLoading(false));
    }
    useEffect(() => { load(); }, []);
    const colorEstado = {
        corriendo: 'blue', esperando: 'yellow', esperando_respuesta: 'yellow', listo: 'green', error: 'red',
    };
    const iconEstado = {
        corriendo: _jsx(ArrowPathIcon, { width: 14, height: 14 }),
        esperando: _jsx(ClockIcon, { width: 14, height: 14 }),
        esperando_respuesta: _jsx(ClockIcon, { width: 14, height: 14 }),
        listo: _jsx(CheckCircleIcon, { width: 14, height: 14 }),
        error: _jsx(ExclamationCircleIcon, { width: 14, height: 14 }),
    };
    return (_jsxs("div", { className: "page", children: [_jsxs("header", { className: "page-header", children: [_jsx("h2", { children: "Logs de ejecuci\u00F3n" }), _jsxs("button", { onClick: load, className: "btn-ghost", style: { display: 'flex', alignItems: 'center', gap: 5 }, disabled: loading, children: [_jsx(ArrowPathIcon, { width: 15, height: 15, style: loading ? { animation: 'spin 1s linear infinite' } : {} }), "Actualizar"] })] }), runs.length === 0 ? (_jsx("p", { className: "empty", children: "Sin ejecuciones a\u00FAn." })) : (_jsx("ul", { className: "log-list", children: runs.map((r) => (_jsxs("li", { className: "log-item", children: [_jsxs("span", { className: `estado estado-${colorEstado[r.estado] ?? 'blue'}`, style: { display: 'flex', alignItems: 'center', gap: 4 }, children: [iconEstado[r.estado], " ", r.estado] }), _jsxs("div", { className: "log-detail", children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx("span", { children: r.flowId?.nombre ?? '—' }), r.cuentaUsername && (_jsxs("span", { style: acctBadgeStyle(r.cuentaUsername), children: ["@", r.cuentaUsername] }))] }), _jsxs("span", { className: "contact-name", children: ["@", r.contactId?.username ?? r.contactId?.igScopedId ?? '—'] }), r.errorMsg && _jsx("span", { className: "error-msg", children: r.errorMsg })] }), _jsx("span", { className: "log-time", children: new Date(r.createdAt).toLocaleString('es-CL') })] }, r._id))) }))] }));
}
