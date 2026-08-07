'use client'

import { useRef, useState, useTransition } from 'react'
import { X, Send, Plus } from 'lucide-react'
import { addMessage } from '@/app/actions/messages'

const COLORS = [
  { label: 'Rosa', value: '#fecdd3' },
  { label: 'Lavanda', value: '#ddd6fe' },
  { label: 'Matcha', value: '#bbf7d0' },
  { label: 'Amarillo', value: '#fef08a' },
  { label: 'Cielo', value: '#bae6fd' },
]

export function AddMessageModal() {
  const [open, setOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState(COLORS[0].value)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const dialogRef = useRef<HTMLDialogElement>(null)

  const openModal = () => {
    setOpen(true)
    setTimeout(() => dialogRef.current?.showModal(), 10)
  }

  const closeModal = () => {
    dialogRef.current?.close()
    setOpen(false)
    setError('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !content.trim()) {
      setError('Completa tu nombre y mensaje.')
      return
    }
    startTransition(async () => {
      try {
        await addMessage({ author, content, color })
        setAuthor('')
        setContent('')
        setColor(COLORS[0].value)
        setError('')
        closeModal()
      } catch {
        setError('Error al enviar. Intentá de nuevo.')
      }
    })
  }

  return (
    <>
      <button className="fab" onClick={openModal} aria-label="Dejar un mensaje">
        <Plus size={24} />
      </button>

      <dialog
        ref={dialogRef}
        className="modal-backdrop"
        onClick={e => { if (e.target === dialogRef.current) closeModal() }}
      >
        {open && (
          <div className="modal-card" style={{ '--note-color': color } as React.CSSProperties}>
            <button className="modal-close" onClick={closeModal} aria-label="Cerrar">
              <X size={18} />
            </button>

            <div className="modal-tape" aria-hidden="true" />
            <h2 className="modal-title">Deja tu huella</h2>

            <form onSubmit={handleSubmit} className="modal-form">
              <label className="form-label" htmlFor="author">
                Nombre / Apodo
              </label>
              <input
                id="author"
                className="form-input"
                type="text"
                placeholder="Tu nombre..."
                value={author}
                onChange={e => setAuthor(e.target.value)}
                maxLength={40}
                required
              />

              <label className="form-label" htmlFor="content">
                Mensaje para Valen
              </label>
              <textarea
                id="content"
                className="form-textarea"
                placeholder="Escribí lo que quieras decirle..."
                value={content}
                onChange={e => setContent(e.target.value)}
                maxLength={300}
                rows={4}
                required
              />

              <fieldset className="color-picker">
                <legend className="form-label">Color del post-it</legend>
                <div className="color-swatches">
                  {COLORS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      className={`swatch ${color === c.value ? 'swatch--selected' : ''}`}
                      style={{ background: c.value }}
                      aria-label={c.label}
                      aria-pressed={color === c.value}
                      onClick={() => setColor(c.value)}
                    />
                  ))}
                </div>
              </fieldset>

              {error && <p className="form-error" role="alert">{error}</p>}

              <button type="submit" className="btn-submit" disabled={isPending}>
                <Send size={16} />
                <span>{isPending ? 'Enviando...' : 'Enviar mensaje'}</span>
              </button>
            </form>
          </div>
        )}
      </dialog>
    </>
  )
}
