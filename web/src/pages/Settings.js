import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
export default function Settings() {
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNext, setShowNext] = useState(false);
    const [status, setStatus] = useState('idle');
    const [msg, setMsg] = useState('');
    async function submit(e) {
        e.preventDefault();
        if (next !== confirm) {
            setStatus('error');
            setMsg('Las contraseñas no coinciden');
            return;
        }
        setStatus('saving');
        try {
            await api.post('/auth/change-password', { currentPassword: current, newPassword: next });
            setStatus('ok');
            setMsg('Contraseña actualizada correctamente');
            setCurrent('');
            setNext('');
            setConfirm('');
            setTimeout(() => setStatus('idle'), 3000);
        }
        catch (err) {
            setStatus('error');
            setMsg(err?.message ?? 'Error al cambiar la contraseña');
            setTimeout(() => setStatus('idle'), 3500);
        }
    }
    return (_jsx("div", { style: { maxWidth: 420, margin: '0 auto', paddingTop: 8 }, children: _jsxs("div", { style: card, children: [_jsx("h2", { style: cardTitle, children: "Cambiar contrase\u00F1a" }), _jsxs("form", { onSubmit: submit, style: { display: 'flex', flexDirection: 'column', gap: 16 }, children: [_jsx(Field, { label: "Contrase\u00F1a actual", show: showCurrent, onToggle: () => setShowCurrent(v => !v), children: _jsx("input", { type: showCurrent ? 'text' : 'password', value: current, onChange: e => setCurrent(e.target.value), required: true, style: input, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" }) }), _jsx(Field, { label: "Nueva contrase\u00F1a", show: showNext, onToggle: () => setShowNext(v => !v), children: _jsx("input", { type: showNext ? 'text' : 'password', value: next, onChange: e => setNext(e.target.value), required: true, minLength: 6, style: input, placeholder: "M\u00EDnimo 6 caracteres" }) }), _jsx(Field, { label: "Confirmar nueva contrase\u00F1a", children: _jsx("input", { type: "password", value: confirm, onChange: e => setConfirm(e.target.value), required: true, style: input, placeholder: "Repite la nueva contrase\u00F1a" }) }), status !== 'idle' && (_jsx("div", { style: {
                                padding: '10px 14px', borderRadius: 8, fontSize: 13,
                                background: status === 'ok' ? 'rgba(22,163,74,0.08)' : status === 'error' ? 'rgba(220,38,38,0.08)' : 'rgba(100,116,139,0.08)',
                                color: status === 'ok' ? '#15803d' : status === 'error' ? '#dc2626' : '#475569',
                                border: `1px solid ${status === 'ok' ? 'rgba(22,163,74,0.2)' : status === 'error' ? 'rgba(220,38,38,0.2)' : 'rgba(100,116,139,0.2)'}`,
                            }, children: status === 'saving' ? 'Guardando...' : msg })), _jsx("button", { type: "submit", disabled: status === 'saving', style: btnSave, children: status === 'saving' ? 'Guardando...' : 'Actualizar contraseña' })] })] }) }));
}
function Field({ label, show, onToggle, children }) {
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 5 }, children: [_jsx("label", { style: labelStyle, children: label }), _jsxs("div", { style: { position: 'relative' }, children: [children, onToggle && (_jsx("button", { type: "button", onClick: onToggle, style: eyeBtn, children: show ? _jsx(EyeSlashIcon, { width: 16 }) : _jsx(EyeIcon, { width: 16 }) }))] })] }));
}
const card = {
    background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
    padding: '28px 28px', boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
};
const cardTitle = {
    fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 20px',
};
const labelStyle = {
    fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em',
};
const input = {
    width: '100%', padding: '9px 36px 9px 11px', borderRadius: 8,
    border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A',
    fontSize: 13, outline: 'none', boxSizing: 'border-box',
    fontFamily: 'Inter, -apple-system, sans-serif',
};
const eyeBtn = {
    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex',
};
const btnSave = {
    background: 'linear-gradient(135deg,#FD5256,#FA8400)', color: '#fff',
    border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer',
    fontWeight: 600, fontSize: 13, fontFamily: 'Inter, -apple-system, sans-serif',
};
