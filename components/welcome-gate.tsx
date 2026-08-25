'use client'

import { Cake, Heart } from 'lucide-react'

interface WelcomeGateProps {
  onSelectRole: (role: 'valen' | 'guest') => void
}

export function WelcomeGate({ onSelectRole }: WelcomeGateProps) {
  return (
    <div className="welcome-screen">
      <p className="welcome-eyebrow">Un regalo digital</p>
      <h1 className="welcome-title">¿Quién eres?</h1>
      <p className="welcome-subtitle">Elegí una opción para continuar</p>

      <div className="role-grid">
        <button
          type="button"
          className="role-btn role-btn--valen"
          onClick={() => onSelectRole('valen')}
        >
          <span className="role-icon" aria-hidden="true">
            <Cake size={28} />
          </span>
          <span className="role-btn-label">Soy Valen</span>
          <span className="role-btn-desc">Soplar mis velas y leer mis mensajes</span>
        </button>

        <button
          type="button"
          className="role-btn role-btn--guest"
          onClick={() => onSelectRole('guest')}
        >
          <span className="role-icon" aria-hidden="true">
            <Heart size={28} />
          </span>
          <span className="role-btn-label">Vengo a dejar un mensaje</span>
          <span className="role-btn-desc">Subir una foto y un saludo para Valen</span>
        </button>
      </div>
    </div>
  )
}
