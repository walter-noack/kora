import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, UserCircleIcon, TagIcon, ChatBubbleLeftIcon, ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline'
import { api } from '../lib/api'

interface Contact {
  _id: string
  username: string
  igScopedId: string
  tags: string[]
  fields: Record<string, string>
  lastMessageAt: string
}

interface Message {
  _id: string
  direccion: 'entrante' | 'saliente'
  texto: string
  createdAt: string
}

export default function ContactDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [contact, setContact] = useState<Contact | null>(null)
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    api.get<Contact>(`/contacts/${id}`).then(setContact).catch(console.error)
    api.get<Message[]>(`/contacts/${id}/messages`).then(setMessages).catch(console.error)
  }, [id])

  if (!contact) return <div className="page"><p className="empty">Cargando...</p></div>

  return (
    <div className="page" style={{ maxWidth: 680 }}>
      <button onClick={() => navigate(-1)} className="btn-back">
        <ArrowLeftIcon width={16} height={16} /> Volver
      </button>

      {/* Header del contacto */}
      <div className="contact-header">
        <UserCircleIcon width={56} height={56} style={{ color: 'var(--muted)' }} />
        <div>
          <h2>{contact.username ? `@${contact.username}` : contact.igScopedId}</h2>
          {contact.lastMessageAt && (
            <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
              Último mensaje: {new Date(contact.lastMessageAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Tags y campos */}
      {(contact.tags.length > 0 || Object.keys(contact.fields ?? {}).length > 0) && (
        <div className="contact-meta">
          {contact.tags.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <TagIcon width={15} height={15} style={{ color: 'var(--orange)' }} />
              {contact.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
          {Object.entries(contact.fields ?? {}).map(([k, v]) => (
            <div key={k} style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              <strong style={{ color: 'var(--text)' }}>{k}:</strong> {v}
            </div>
          ))}
        </div>
      )}

      {/* Conversación */}
      <div className="chat-thread">
        {messages.length === 0 ? (
          <p className="empty">Sin mensajes registrados.</p>
        ) : (
          messages.map((m) => (
            <div key={m._id} className={`chat-bubble ${m.direccion}`}>
              <span className="bubble-icon">
                {m.direccion === 'entrante'
                  ? <ChatBubbleLeftIcon width={14} height={14} />
                  : <ChatBubbleOvalLeftEllipsisIcon width={14} height={14} />
                }
              </span>
              <div className="bubble-content">
                <p>{m.texto}</p>
                <span className="bubble-time">{new Date(m.createdAt).toLocaleTimeString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
