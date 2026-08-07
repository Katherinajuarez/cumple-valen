'use client'

import { useEffect, useRef, useTransition } from 'react'
import { Calendar, Trash2 } from 'lucide-react'
import { deleteMessage } from '@/app/actions/messages'

interface Message {
  id: number
  author: string
  content: string
  color: string
  photoUrl?: string | null
  createdAt: Date
}

interface BoardProps {
  messages: Message[]
}

// Deterministic rotation based on id to avoid hydration mismatch
function getRotation(id: number) {
  const rotations = [-3, -2, -1, 0, 1, 2, 3, -2.5, 1.5, -1.5]
  return rotations[id % rotations.length]
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
  })
}

function PostIt({ message }: { message: Message }) {
  const rot = getRotation(message.id)
  const ref = useRef<HTMLDivElement>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          ref.current?.classList.add('note--visible')
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  function handleDelete() {
    if (!confirm(`¿Borrar el mensaje de ${message.author}?`)) return
    startTransition(() => deleteMessage(message.id))
  }

  return (
    <div
      ref={ref}
      className="note"
      style={{
        '--note-color': message.color,
        '--note-rot': `${rot}deg`,
        opacity: pending ? 0.4 : undefined,
        transition: pending ? 'opacity 0.2s ease' : undefined,
      } as React.CSSProperties}
    >
      <div className="note-tape" aria-hidden="true" />
      <button
        onClick={handleDelete}
        className="note-delete-btn"
        aria-label={`Borrar mensaje de ${message.author}`}
        title="Borrar mensaje"
        disabled={pending}
      >
        <Trash2 size={13} />
      </button>
      {message.photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={message.photoUrl}
          alt={`Foto de ${message.author}`}
          className="note-photo"
          loading="lazy"
        />
      )}
      <p className="note-content">{message.content}</p>
      <div className="note-footer">
        <span className="note-author">— {message.author}</span>
        <span className="note-date">
          <Calendar size={10} />
          {formatDate(message.createdAt)}
        </span>
      </div>
    </div>
  )
}

export function Board({ messages }: BoardProps) {
  if (messages.length === 0) {
    return (
      <section className="board board--empty" aria-label="Tablero de mensajes">
        <p className="board-empty-text">
          Todavía no hay mensajes. ¡Sé el primero en dejar uno!
        </p>
      </section>
    )
  }

  return (
    <section className="board" aria-label="Tablero de mensajes">
      <h2 className="board-title">Mensajes para Valen</h2>
      <div className="board-grid">
        {messages.map(msg => (
          <PostIt key={msg.id} message={msg} />
        ))}
      </div>
    </section>
  )
}
