'use client'

import { useRef, useState, useTransition } from 'react'
import { X, Send, Plus, ImagePlus, XCircle } from 'lucide-react'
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
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openModal = () => {
    setOpen(true)
    setTimeout(() => dialogRef.current?.showModal(), 10)
  }

  const closeModal = () => {
    dialogRef.current?.close()
    setOpen(false)
    setError('')
    setPhotoFile(null)
    setPhotoPreview(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Solo se permiten imágenes (JPG, PNG, GIF, WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar 5 MB.')
      return
    }
    setError('')
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = e => setPhotoPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const removePhoto = () => {
    setPhotoFile(null)
    setPhotoPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !content.trim()) {
      setError('Completá tu nombre y mensaje.')
      return
    }
    startTransition(async () => {
      try {
        let photoUrl: string | undefined

        // Upload photo to Vercel Blob if provided
        if (photoFile) {
          setUploadProgress(true)
          const fd = new FormData()
          fd.append('file', photoFile)
          const res = await fetch('/api/upload', { method: 'POST', body: fd })
          const json = await res.json()
          setUploadProgress(false)
          if (!res.ok) {
            setError(json.error ?? 'Error al subir la imagen.')
            return
          }
          photoUrl = json.url
        }

        await addMessage({ author, content, color, photoUrl })
        setAuthor('')
        setContent('')
        setColor(COLORS[0].value)
        setPhotoFile(null)
        setPhotoPreview(null)
        setError('')
        closeModal()
      } catch {
        setUploadProgress(false)
        setError('Error al enviar. Intentá de nuevo.')
      }
    })
  }

  const isLoading = isPending || uploadProgress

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
              <div>
                <label className="form-label" htmlFor="author">Nombre / Apodo</label>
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
              </div>

              <div>
                <label className="form-label" htmlFor="content">Mensaje para Valen</label>
                <textarea
                  id="content"
                  className="form-textarea"
                  placeholder="Escribí lo que quieras decirle..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  maxLength={300}
                  rows={3}
                  required
                />
              </div>

              {/* Photo upload */}
              <div>
                <span className="form-label">Foto (opcional)</span>
                {photoPreview ? (
                  <div className="photo-preview-wrapper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoPreview} alt="Vista previa" className="photo-preview" />
                    <button
                      type="button"
                      className="photo-remove-btn"
                      onClick={removePhoto}
                      aria-label="Quitar foto"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="photo-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Subir una foto"
                  >
                    <ImagePlus size={20} />
                    <span>Subir una foto</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                  aria-hidden="true"
                />
              </div>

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

              <button type="submit" className="btn-submit" disabled={isLoading}>
                <Send size={16} />
                <span>
                  {uploadProgress ? 'Subiendo foto...' : isPending ? 'Enviando...' : 'Enviar mensaje'}
                </span>
              </button>
            </form>
          </div>
        )}
      </dialog>
    </>
  )
}
