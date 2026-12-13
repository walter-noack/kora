import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircleIcon, CheckCircleIcon, XCircleIcon, ArrowPathIcon, KeyIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
const API_BASE = import.meta.env.VITE_API_URL ?? '/api';
export default function Dashboard() {
    const [accounts, setAccounts] = useState([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const oauthStatus = searchParams.get('oauth');
    const oauthAccounts = searchParams.get('accounts');
    const oauthReason = searchParams.get('reason');
    const [showManual, setShowManual] = useState(false);
    const [token, setToken] = useState('');
    const [igUserId, setIgUserId] = useState('');
    const [manualStatus, setManualStatus] = useState('idle');
    const [manualMsg, setManualMsg] = useState('');
    function reload() {
        api.get('/instagram/accounts').then(setAccounts).catch(console.error);
    }
    useEffect(() => {
        reload();
        if (oauthStatus)
            setTimeout(() => setSearchParams({}), 5000);
    }, []);
    async function connectManual(e) {
        e.preventDefault();
        if (!token.trim() || !igUserId.trim())
            return;
        setManualStatus('saving');
        try {
            const res = await api.post('/instagram/connect', {
                token: token.trim(),
                igUserId: igUserId.trim(),
            });
            setManualMsg(`@${res.username} conectada`);
            setManualStatus('ok');
            setToken('');
            setIgUserId('');
            setShowManual(false);
            reload();
            setTimeout(() => setManualStatus('idle'), 3000);
        }
        catch (err) {
            setManualStatus('error');
            setManualMsg(err?.message ?? 'Error al conectar');
            setTimeout(() => setManualStatus('idle'), 4000);
        }
    }
    return (_jsxs("div", { className: "page", children: [_jsxs("header", { className: "page-header", children: [_jsx("h2", { children: "Cuentas conectadas" }), _jsxs("div", { style: { display: 'flex', gap: 8 }, children: [_jsxs("button", { className: "btn-ghost", onClick: () => setShowManual(v => !v), style: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }, children: [_jsx(KeyIcon, { width: 15 }), " Manual"] }), _jsxs("button", { className: "btn-primary", onClick: () => { window.location.href = `${API_BASE}/instagram/auth`; }, style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(PlusCircleIcon, { width: 16, height: 16 }), " Conectar cuenta"] })] })] }), oauthStatus === 'ok' && (_jsxs("div", { style: banner('#dcfce7', '#16a34a'), children: ["\u2713 ", oauthAccounts, " conectada", oauthAccounts?.includes(',') ? 's' : '', " correctamente"] })), oauthStatus === 'error' && (_jsxs("div", { style: banner('#fee2e2', '#dc2626'), children: ["Error al conectar (", oauthReason, "). Intenta de nuevo."] })), manualStatus === 'ok' && (_jsxs("div", { style: banner('#dcfce7', '#16a34a'), children: ["\u2713 ", manualMsg] })), showManual && (_jsxs("form", { onSubmit: connectManual, style: formStyle, children: [_jsxs("p", { style: { fontSize: 11, color: '#94A3B8', margin: 0 }, children: ["Genera el token desde ", _jsx("strong", { children: "Meta Business Manager \u2192 Usuarios del sistema \u2192 kora System User \u2192 Generar token" }), ". El IG User ID aparece en la secci\u00F3n \"Generar tokens de acceso\" de la app."] }), _jsx("input", { value: token, onChange: e => setToken(e.target.value), placeholder: "Token de acceso", style: inputStyle }), _jsx("input", { value: igUserId, onChange: e => setIgUserId(e.target.value), placeholder: "IG User ID (ej: 17841455790053894)", style: { ...inputStyle, fontFamily: 'monospace' } }), manualStatus === 'error' && _jsx("div", { style: { fontSize: 12, color: '#dc2626' }, children: manualMsg }), _jsx("button", { type: "submit", disabled: manualStatus === 'saving', style: btnStyle, children: manualStatus === 'saving' ? _jsx(ArrowPathIcon, { width: 14, style: { animation: 'spin 1s linear infinite' } }) : 'Conectar' })] })), accounts.length === 0 ? (_jsx("p", { className: "empty", children: "No hay cuentas conectadas a\u00FAn." })) : (_jsx("ul", { className: "account-list", children: accounts.map((a) => (_jsxs("li", { className: "account-item", children: [a.activa
                            ? _jsx(CheckCircleIcon, { width: 18, height: 18, style: { color: 'var(--green)', flexShrink: 0 } })
                            : _jsx(XCircleIcon, { width: 18, height: 18, style: { color: 'var(--muted)', flexShrink: 0 } }), _jsxs("strong", { children: ["@", a.username] }), _jsxs("span", { className: "expires", children: ["Vence ", new Date(a.tokenExpiresAt).toLocaleDateString()] })] }, a._id))) })), _jsxs("nav", { className: "quick-nav", children: [_jsx(Link, { to: "/flows", children: "Flujos" }), _jsx(Link, { to: "/contacts", children: "Contactos" }), _jsx(Link, { to: "/logs", children: "Logs" })] })] }));
}
function banner(bg, color) {
    return { background: bg, color, borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 16, fontWeight: 500 };
}
const formStyle = {
    background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10,
    padding: 16, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8,
};
const inputStyle = {
    padding: '8px 12px', borderRadius: 8, border: '1px solid #E2E8F0',
    background: '#fff', fontSize: 13, outline: 'none',
};
const btnStyle = {
    padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer',
    background: 'linear-gradient(135deg,#FD5256,#FA8400)', color: '#fff',
    fontWeight: 600, fontSize: 13, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 6,
};
