import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Handle, Position } from '@xyflow/react';
import { BoltIcon, ChatBubbleLeftIcon, TagIcon, ClockIcon, CursorArrowRaysIcon, InboxArrowDownIcon } from '@heroicons/react/24/outline';
function NodeShell({ accent, Icon, label, children, source = true, target = true }) {
    return (_jsxs("div", { style: {
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            minWidth: 200,
            display: 'flex',
            overflow: 'hidden',
            boxShadow: '0 1px 4px rgba(15,23,42,0.07)',
            fontFamily: 'Inter, -apple-system, sans-serif',
        }, children: [_jsx("div", { style: { width: 4, background: accent, flexShrink: 0 } }), _jsxs("div", { style: { padding: '10px 13px', flex: 1 }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }, children: [_jsx(Icon, { width: 12, style: { color: accent } }), _jsx("span", { style: { fontSize: 11, fontWeight: 700, color: accent, letterSpacing: '0.04em', textTransform: 'uppercase' }, children: label })] }), _jsx("div", { style: { color: '#475569', fontSize: 12.5, lineHeight: 1.4 }, children: children })] }), target && _jsx(Handle, { type: "target", position: Position.Top, style: { background: accent, border: '2px solid #fff', width: 10, height: 10 } }), source && _jsx(Handle, { type: "source", position: Position.Bottom, style: { background: accent, border: '2px solid #fff', width: 10, height: 10 } })] }));
}
export function TriggerNode({ data }) {
    const kwLabel = data.keyword ? `"${data.keyword}"` : '…';
    const desc = data.tipo === 'keyword_dm' ? `DM con ${kwLabel}` :
        data.tipo === 'first_message' ? 'Primer mensaje recibido' :
            `Comentario con ${kwLabel}${data.postId ? ` en post …${data.postId.slice(-6)}` : ' (cualquier post)'}`;
    return (_jsx(NodeShell, { accent: "#FD5256", Icon: BoltIcon, label: "Disparador", target: false, children: desc }));
}
export function SendDMNode({ data }) {
    const preview = data.text ? `"${data.text.slice(0, 48)}${data.text.length > 48 ? '…' : ''}"` : 'Sin mensaje configurado';
    return (_jsx(NodeShell, { accent: "#FA8400", Icon: ChatBubbleLeftIcon, label: "Enviar DM", children: preview }));
}
export function TagNode({ data }) {
    return (_jsx(NodeShell, { accent: "#FD5256", Icon: TagIcon, label: "Etiquetar", children: data.tag ? `Etiqueta: ${data.tag}` : 'Sin etiqueta configurada' }));
}
export function SendDMButtonNode({ data }) {
    return (_jsxs(NodeShell, { accent: "#7C3AED", Icon: CursorArrowRaysIcon, label: "Bot\u00F3n de respuesta", children: [_jsx("div", { style: { marginBottom: 3 }, children: data.text ? `"${data.text.slice(0, 40)}…"` : 'Sin mensaje' }), _jsx("div", { style: { display: 'inline-block', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 4, padding: '2px 8px', fontSize: 11, color: '#7C3AED' }, children: data.buttonLabel || 'Botón' })] }));
}
export function CollectInputNode({ data }) {
    const preview = data.text ? `"${data.text.slice(0, 40)}${data.text.length > 40 ? '…' : ''}"` : 'Sin pregunta configurada';
    return (_jsxs(NodeShell, { accent: "#0EA5E9", Icon: InboxArrowDownIcon, label: "Recopilar respuesta", children: [_jsx("div", { style: { marginBottom: 3 }, children: preview }), _jsxs("div", { style: { fontSize: 11, color: '#64748B' }, children: ["Campo: ", _jsx("strong", { children: data.field || '—' }), data.validate === 'email' ? ' · validar email' : ''] })] }));
}
export function WaitNode({ data }) {
    const mins = Math.round((data.delayMs ?? 60000) / 60000);
    return (_jsxs(NodeShell, { accent: "#64748B", Icon: ClockIcon, label: "Esperar", children: [mins, " minuto", mins !== 1 ? 's' : '', " antes del siguiente paso"] }));
}
