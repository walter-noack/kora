import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { HomeIcon, BoltIcon, UserGroupIcon, ClipboardDocumentListIcon, ChatBubbleLeftRightIcon, ArrowRightStartOnRectangleIcon, Cog6ToothIcon, SparklesIcon, } from '@heroicons/react/24/outline';
import { useAuth } from './store/auth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Flows from './pages/Flows';
import FlowEditor from './pages/FlowEditor';
import Contacts from './pages/Contacts';
import ContactDetail from './pages/ContactDetail';
import Inbox from './pages/Inbox';
import Logs from './pages/Logs';
import Settings from './pages/Settings';
import Leads from './pages/Leads';
const NAV = [
    { to: '/', label: 'Inicio', Icon: HomeIcon },
    { to: '/inbox', label: 'Bandeja', Icon: ChatBubbleLeftRightIcon },
    { to: '/flows', label: 'Flujos', Icon: BoltIcon },
    { to: '/contacts', label: 'Contactos', Icon: UserGroupIcon },
    { to: '/logs', label: 'Logs', Icon: ClipboardDocumentListIcon },
    { to: '/leads', label: 'Leads', Icon: SparklesIcon },
    { to: '/settings', label: 'Ajustes', Icon: Cog6ToothIcon },
];
function Layout({ children, title }) {
    const logout = useAuth((s) => s.logout);
    return (_jsxs("div", { className: "layout", children: [_jsxs("nav", { className: "sidebar", children: [_jsx("div", { className: "sidebar-logo", children: _jsx("img", { src: "/logo.png", alt: "Kora" }) }), NAV.map(({ to, label, Icon }) => (_jsxs(NavLink, { to: to, end: to === '/', "data-label": label, children: [_jsx(Icon, { width: 20, height: 20 }), _jsx("span", { children: label })] }, to))), _jsxs("button", { className: "logout-btn", "data-label": "Salir", onClick: logout, children: [_jsx(ArrowRightStartOnRectangleIcon, { width: 18, height: 18 }), _jsx("span", { children: "Salir" })] })] }), _jsxs("div", { className: "content", children: [_jsx("div", { className: "topbar", children: _jsx("h1", { children: title }) }), _jsx("div", { className: "page-body", children: children })] })] }));
}
function PrivateRoute({ children }) {
    const token = useAuth((s) => s.token);
    return token ? _jsx(_Fragment, { children: children }) : _jsx(Navigate, { to: "/login", replace: true });
}
export default function App() {
    return (_jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Inicio", children: _jsx(Dashboard, {}) }) }) }), _jsx(Route, { path: "/inbox", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Bandeja de entrada", children: _jsx(Inbox, {}) }) }) }), _jsx(Route, { path: "/flows", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Automatizaciones", children: _jsx(Flows, {}) }) }) }), _jsx(Route, { path: "/contacts", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Contactos", children: _jsx(Contacts, {}) }) }) }), _jsx(Route, { path: "/contacts/:id", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Contacto", children: _jsx(ContactDetail, {}) }) }) }), _jsx(Route, { path: "/logs", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Historial de ejecuciones", children: _jsx(Logs, {}) }) }) }), _jsx(Route, { path: "/flows/:id", element: _jsx(PrivateRoute, { children: _jsx(FlowEditor, {}) }) }), _jsx(Route, { path: "/leads", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Leads", children: _jsx(Leads, {}) }) }) }), _jsx(Route, { path: "/settings", element: _jsx(PrivateRoute, { children: _jsx(Layout, { title: "Ajustes", children: _jsx(Settings, {}) }) }) })] }) }));
}
