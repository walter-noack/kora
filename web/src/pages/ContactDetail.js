import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, UserCircleIcon, TagIcon, ChatBubbleLeftIcon, ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
export default function ContactDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [contact, setContact] = useState(null);
    const [messages, setMessages] = useState([]);
    useEffect(() => {
        api.get(`/contacts/${id}`).then(setContact).catch(console.error);
        api.get(`/contacts/${id}/messages`).then(setMessages).catch(console.error);
    }, [id]);
    if (!contact)
        return _jsx("div", { className: "page", children: _jsx("p", { className: "empty", children: "Cargando..." }) });
    return (_jsxs("div", { className: "page", style: { maxWidth: 680 }, children: [_jsxs("button", { onClick: () => navigate(-1), className: "btn-back", children: [_jsx(ArrowLeftIcon, { width: 16, height: 16 }), " Volver"] }), _jsxs("div", { className: "contact-header", children: [_jsx(UserCircleIcon, { width: 56, height: 56, style: { color: 'var(--muted)' } }), _jsxs("div", { children: [_jsx("h2", { children: contact.username ? `@${contact.username}` : contact.igScopedId }), contact.lastMessageAt && (_jsxs("span", { style: { color: 'var(--muted)', fontSize: '0.85rem' }, children: ["\u00DAltimo mensaje: ", new Date(contact.lastMessageAt).toLocaleString()] }))] })] }), (contact.tags.length > 0 || Object.keys(contact.fields ?? {}).length > 0) && (_jsxs("div", { className: "contact-meta", children: [contact.tags.length > 0 && (_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, children: [_jsx(TagIcon, { width: 15, height: 15, style: { color: 'var(--orange)' } }), contact.tags.map((t) => _jsx("span", { className: "tag", children: t }, t))] })), Object.entries(contact.fields ?? {}).map(([k, v]) => (_jsxs("div", { style: { fontSize: '0.85rem', color: 'var(--muted)' }, children: [_jsxs("strong", { style: { color: 'var(--text)' }, children: [k, ":"] }), " ", v] }, k)))] })), _jsx("div", { className: "chat-thread", children: messages.length === 0 ? (_jsx("p", { className: "empty", children: "Sin mensajes registrados." })) : (messages.map((m) => (_jsxs("div", { className: `chat-bubble ${m.direccion}`, children: [_jsx("span", { className: "bubble-icon", children: m.direccion === 'entrante'
                                ? _jsx(ChatBubbleLeftIcon, { width: 14, height: 14 })
                                : _jsx(ChatBubbleOvalLeftEllipsisIcon, { width: 14, height: 14 }) }), _jsxs("div", { className: "bubble-content", children: [_jsx("p", { children: m.texto }), _jsx("span", { className: "bubble-time", children: new Date(m.createdAt).toLocaleTimeString() })] })] }, m._id)))) })] }));
}
