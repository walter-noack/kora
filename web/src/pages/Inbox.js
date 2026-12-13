import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircleIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
export default function Inbox() {
    const [contacts, setContacts] = useState([]);
    const navigate = useNavigate();
    useEffect(() => {
        api.get('/contacts').then(setContacts).catch(console.error);
    }, []);
    return (_jsxs("div", { className: "page", children: [_jsxs("header", { className: "page-header", children: [_jsx("h2", { children: "Bandeja" }), _jsxs("span", { className: "count", children: [contacts.length, " conversaciones"] })] }), contacts.length === 0 ? (_jsxs("div", { className: "empty-inbox", children: [_jsx(ChatBubbleLeftRightIcon, { width: 48, height: 48, style: { color: 'var(--border)', marginBottom: 12 } }), _jsx("p", { children: "Ninguna conversaci\u00F3n a\u00FAn." }), _jsx("p", { style: { fontSize: '0.85rem', color: 'var(--muted)' }, children: "Los mensajes de Instagram aparecer\u00E1n aqu\u00ED cuando lleguen." })] })) : (_jsx("ul", { className: "contact-list", children: contacts.map((c) => (_jsxs("li", { className: "contact-item", style: { cursor: 'pointer' }, onClick: () => navigate(`/contacts/${c._id}`), children: [_jsx(UserCircleIcon, { width: 40, height: 40, style: { color: 'var(--muted)', flexShrink: 0 } }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsx("div", { style: { fontWeight: 600, fontSize: '0.95rem' }, children: c.username ? `@${c.username}` : c.igScopedId }), c.tags.length > 0 && (_jsx("div", { style: { display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }, children: c.tags.map((t) => _jsx("span", { className: "tag", children: t }, t)) }))] }), c.lastMessageAt && (_jsx("span", { className: "last-msg", children: new Date(c.lastMessageAt).toLocaleDateString() }))] }, c._id))) }))] }));
}
