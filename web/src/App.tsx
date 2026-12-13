import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom'
import {
  HomeIcon,
  BoltIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  ArrowRightStartOnRectangleIcon,
  Cog6ToothIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from './store/auth'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Flows from './pages/Flows'
import FlowEditor from './pages/FlowEditor'
import Contacts from './pages/Contacts'
import ContactDetail from './pages/ContactDetail'
import Inbox from './pages/Inbox'
import Logs from './pages/Logs'
import Settings from './pages/Settings'
import Leads from './pages/Leads'

const NAV = [
  { to: '/',          label: 'Inicio',       Icon: HomeIcon },
  { to: '/inbox',     label: 'Bandeja',      Icon: ChatBubbleLeftRightIcon },
  { to: '/flows',     label: 'Flujos',       Icon: BoltIcon },
  { to: '/contacts',  label: 'Contactos',    Icon: UserGroupIcon },
  { to: '/logs',      label: 'Logs',         Icon: ClipboardDocumentListIcon },
  { to: '/leads',     label: 'Leads',        Icon: SparklesIcon },
  { to: '/settings',  label: 'Ajustes',      Icon: Cog6ToothIcon },
]


function Layout({ children, title }: { children: React.ReactNode; title: string }) {
  const logout = useAuth((s) => s.logout)
  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <img src="/logo.png" alt="Kora" />
        </div>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} data-label={label}>
            <Icon width={20} height={20} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button className="logout-btn" data-label="Salir" onClick={logout}>
          <ArrowRightStartOnRectangleIcon width={18} height={18} />
          <span>Salir</span>
        </button>
      </nav>
      <div className="content">
        <div className="topbar"><h1>{title}</h1></div>
        <div className="page-body">{children}</div>
      </div>
    </div>
  )
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuth((s) => s.token)
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Layout title="Inicio"><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/inbox" element={<PrivateRoute><Layout title="Bandeja de entrada"><Inbox /></Layout></PrivateRoute>} />
        <Route path="/flows" element={<PrivateRoute><Layout title="Automatizaciones"><Flows /></Layout></PrivateRoute>} />
        <Route path="/contacts" element={<PrivateRoute><Layout title="Contactos"><Contacts /></Layout></PrivateRoute>} />
        <Route path="/contacts/:id" element={<PrivateRoute><Layout title="Contacto"><ContactDetail /></Layout></PrivateRoute>} />
        <Route path="/logs" element={<PrivateRoute><Layout title="Historial de ejecuciones"><Logs /></Layout></PrivateRoute>} />
        <Route path="/flows/:id" element={<PrivateRoute><FlowEditor /></PrivateRoute>} />
        <Route path="/leads" element={<PrivateRoute><Layout title="Leads"><Leads /></Layout></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><Layout title="Ajustes"><Settings /></Layout></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
