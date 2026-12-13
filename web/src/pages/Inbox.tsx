import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserCircleIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'

interface Contact {
  _id: string
  username: string
  igScopedId: string
  tags: string[]
  lastMessageAt: string
  lastMessage?: string
}

export default function Inbox() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get<Contact[]>('/contacts').then(setContacts).catch(console.error)
  }, [])

  return (
    <div className="page">
      <header className="page-header">
        <h2>Bandeja</h2>
        <span className="count">{contacts.length} conversaciones</span>
      </header>

      {contacts.length === 0 ? (
        <div className="empty-inbox">
          <ChatBubbleLeftRightIcon width={48} height={48} style={{ color: 'var(--border)', marginBottom: 12 }} />
          <p>Ninguna conversación aún.</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Los mensajes de Instagram aparecerán aquí cuando lleguen.</p>
        </div>
      ) : (
        <ul className="contact-list">
          {contacts.map((c) => (
            <li
              key={c._id}
              className="contact-item"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/contacts/${c._id}`)}
            >
              <UserCircleIcon width={40} height={40} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {c.username ? `@${c.username}` : c.igScopedId}
                </div>
                {c.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
                    {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  </div>
                )}
              </div>
              {c.lastMessageAt && (
                <span className="last-msg">
                  {new Date(c.lastMessageAt).toLocaleDateString()}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
