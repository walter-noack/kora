import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { BoltIcon, ChatBubbleLeftIcon, TagIcon, ClockIcon, XMarkIcon, CursorArrowRaysIcon, } from '@heroicons/react/24/outline';
const VARS = [
    { tag: '{{nombre}}', desc: 'Nombre del contacto' },
    { tag: '{{usuario}}', desc: 'Username (@handle)' },
    { tag: '{{keyword}}', desc: 'Palabra que activó el flujo' },
    { tag: '{{fecha}}', desc: 'Fecha actual' },
];
const NODE_META = {
    trigger: { label: 'Disparador', color: '#FD5256', Icon: BoltIcon },
    sendDM: { label: 'Enviar DM', color: '#FA8400', Icon: ChatBubbleLeftIcon },
    sendDMButton: { label: 'Botón respuesta', color: '#7C3AED', Icon: CursorArrowRaysIcon },
    collectInput: { label: 'Pedir respuesta', color: '#0EA5E9', Icon: ChatBubbleLeftIcon },
    tagContact: { label: 'Etiquetar', color: '#FD5256', Icon: TagIcon },
    wait: { label: 'Esperar', color: '#64748B', Icon: ClockIcon },
};
export function NodePanel({ node, onChange, onClose }) {
    const remote = node.data;
    const [local, setLocal] = useState(remote);
    useEffect(() => { setLocal(remote); }, [node.id]);
    function set(patch) { setLocal((p) => ({ ...p, ...patch })); }
    function flush(patch) { onChange(patch ? { ...local, ...patch } : local); }
    const meta = NODE_META[node.type] ?? { label: node.type, color: '#64748B', Icon: BoltIcon };
    return (_jsxs("div", { style: {
            width: 272, height: '100%', display: 'flex', flexDirection: 'column',
            fontFamily: 'Inter, -apple-system, sans-serif',
        }, children: [_jsxs("div", { style: {
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', borderBottom: '1px solid #F1F5F9',
                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 7 }, children: [_jsx("div", { style: { background: `${meta.color}18`, borderRadius: 7, padding: 5, display: 'flex' }, children: _jsx(meta.Icon, { width: 14, style: { color: meta.color } }) }), _jsx("span", { style: { fontWeight: 600, fontSize: 13.5, color: '#0F172A' }, children: meta.label })] }), _jsx("button", { onClick: onClose, style: { background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', padding: 4 }, children: _jsx(XMarkIcon, { width: 16 }) })] }), _jsxs("div", { style: { flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }, children: [node.type === 'trigger' && (_jsx("p", { style: { color: '#64748B', fontSize: 12.5, lineHeight: 1.6, margin: 0 }, children: "Configura el tipo de disparador y la palabra clave en el panel izquierdo." })), node.type === 'sendDM' && (_jsxs(Field, { label: "Mensaje a enviar", children: [_jsx("textarea", { id: "dm-text", value: local.text ?? '', rows: 5, onChange: (e) => set({ text: e.target.value }), onBlur: () => flush(), placeholder: "Hola {{nombre}}, gracias por escribir...", style: { ...inputStyle, resize: 'vertical' } }), _jsx("p", { style: { color: '#94A3B8', fontSize: 11, marginTop: 2 }, children: "Haz clic en una variable para insertarla:" }), _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 5 }, children: VARS.map((v) => (_jsx("button", { type: "button", title: v.desc, onClick: () => {
                                        const el = document.getElementById('dm-text');
                                        const start = el?.selectionStart ?? (local.text ?? '').length;
                                        const current = local.text ?? '';
                                        const next = current.slice(0, start) + v.tag + current.slice(start);
                                        set({ text: next });
                                        flush({ text: next });
                                        setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length); }, 0);
                                    }, style: chipStyle, children: v.tag }, v.tag))) })] })), node.type === 'sendDMButton' && (_jsxs(_Fragment, { children: [_jsxs(Field, { label: "Mensaje de apertura", children: [_jsx("textarea", { id: "dmb-text", value: local.text ?? '', rows: 4, onChange: (e) => set({ text: e.target.value }), onBlur: () => flush(), placeholder: "\u00A1Hola! Apreta el bot\u00F3n y te env\u00EDo el link \uD83D\uDC47", style: { ...inputStyle, resize: 'vertical' } }), _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 5 }, children: VARS.map((v) => (_jsx("button", { type: "button", title: v.desc, onClick: () => {
                                                const el = document.getElementById('dmb-text');
                                                const start = el?.selectionStart ?? (local.text ?? '').length;
                                                const next = (local.text ?? '').slice(0, start) + v.tag + (local.text ?? '').slice(start);
                                                set({ text: next });
                                                flush({ text: next });
                                                setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length); }, 0);
                                            }, style: chipStyle, children: v.tag }, v.tag))) })] }), _jsx(Field, { label: "Texto del bot\u00F3n", children: _jsx("input", { value: local.buttonLabel ?? '', onChange: (e) => set({ buttonLabel: e.target.value }), onBlur: () => flush(), placeholder: "Obtener el link", style: inputStyle }) })] })), node.type === 'collectInput' && (_jsxs(_Fragment, { children: [_jsxs(Field, { label: "Pregunta / mensaje", children: [_jsx("textarea", { id: "ci-text", value: local.text ?? '', rows: 4, onChange: (e) => set({ text: e.target.value }), onBlur: () => flush(), placeholder: "\u00BFCu\u00E1l es tu correo electr\u00F3nico?", style: { ...inputStyle, resize: 'vertical' } }), _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 5 }, children: VARS.map((v) => (_jsx("button", { type: "button", title: v.desc, onClick: () => {
                                                const el = document.getElementById('ci-text');
                                                const start = el?.selectionStart ?? (local.text ?? '').length;
                                                const next = (local.text ?? '').slice(0, start) + v.tag + (local.text ?? '').slice(start);
                                                set({ text: next });
                                                flush({ text: next });
                                                setTimeout(() => { el?.focus(); el?.setSelectionRange(start + v.tag.length, start + v.tag.length); }, 0);
                                            }, style: chipStyle, children: v.tag }, v.tag))) })] }), _jsx(Field, { label: "Guardar respuesta en campo", children: _jsx("input", { value: local.field ?? '', onChange: (e) => set({ field: e.target.value }), onBlur: () => flush(), placeholder: "correo, respuestaCalificadora...", style: inputStyle }) }), _jsx(Field, { label: "Validaci\u00F3n", children: _jsxs("select", { value: local.validate ?? '', onChange: (e) => { set({ validate: e.target.value }); flush({ validate: e.target.value }); }, style: inputStyle, children: [_jsx("option", { value: "", children: "Sin validaci\u00F3n" }), _jsx("option", { value: "email", children: "Email v\u00E1lido" })] }) }), local.validate === 'email' && (_jsx(Field, { label: "Mensaje si email inv\u00E1lido", children: _jsx("input", { value: local.errorText ?? '', onChange: (e) => set({ errorText: e.target.value }), onBlur: () => flush(), placeholder: "Ese correo no parece v\u00E1lido \u00BFPuedes revisarlo?", style: inputStyle }) }))] })), node.type === 'tagContact' && (_jsx(Field, { label: "Etiqueta", children: _jsx("input", { value: local.tag ?? '', onChange: (e) => set({ tag: e.target.value }), onBlur: () => flush(), placeholder: "lead, cliente, interesado...", style: inputStyle }) })), node.type === 'wait' && (_jsx(Field, { label: "Tiempo de espera (minutos)", children: _jsx("input", { type: "number", min: 1, value: Math.round((local.delayMs ?? 60000) / 60000), onChange: (e) => set({ delayMs: Number(e.target.value) * 60000 }), onBlur: () => flush(), style: inputStyle }) }))] })] }));
}
function Field({ label, children }) {
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 6 }, children: [_jsx("label", { style: { color: '#64748B', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }, children: label }), children] }));
}
const inputStyle = {
    background: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0F172A',
    padding: '9px 11px', borderRadius: 7, fontSize: 13, outline: 'none', width: '100%',
    fontFamily: 'Inter, -apple-system, sans-serif',
};
const chipStyle = {
    background: 'rgba(253,82,86,0.07)', border: '1px solid rgba(253,82,86,0.2)',
    color: '#C0392B', borderRadius: 5, padding: '3px 8px', fontSize: 11.5,
    fontFamily: 'monospace', cursor: 'pointer', fontWeight: 500,
};
