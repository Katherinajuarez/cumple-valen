'use client'

import { ArrowLeft } from 'lucide-react'
import { MessageForm } from './message-form'

interface GuestViewProps {
  onBack: () => void
}

export function GuestView({ onBack }: GuestViewProps) {
  return (
    <div className="guest-view">
      <button type="button" className="guest-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Volver</span>
      </button>

      <p className="guest-eyebrow">Para Valen</p>
      <h1 className="guest-title">Dejale tu saludo</h1>
      <p className="guest-subtitle">
        Escribí un mensaje y, si querés, sumale una foto. Va a quedar guardado en su tablero de recuerdos.
      </p>

      <MessageForm />
    </div>
  )
}
