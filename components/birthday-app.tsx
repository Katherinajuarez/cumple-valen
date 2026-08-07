'use client'

import { useEffect, useRef, useState } from 'react'
import { CakeView } from './cake-view'
import { Board } from './board'
import { MusicPlayer } from './music-player'
import { AddMessageModal } from './add-message-modal'

interface Message {
  id: number
  author: string
  content: string
  color: string
  photoUrl?: string | null
  createdAt: Date
}

interface BirthdayAppProps {
  initialMessages: Message[]
}

const STORAGE_KEY = 'valen-board-unlocked'

export function BirthdayApp({ initialMessages }: BirthdayAppProps) {
  // Persist board unlock so it survives page reloads
  const [showBoard, setShowBoard] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null)

  // Read persisted state on mount (client-only)
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === 'true') {
        setShowBoard(true)
      }
    } catch {
      // localStorage unavailable (private mode etc.) — ignore
    }
  }, [])

  const handleBlown = () => {
    setShowBoard(true)
    try { localStorage.setItem(STORAGE_KEY, 'true') } catch {}
    setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 300)
  }

  return (
    <div className="checkered-bg" style={{ minHeight: '100svh' }}>
      <MusicPlayer />

      {/* Cake screen — hidden (not removed) once board is shown */}
      <section
        aria-label="Pastel de cumpleaños"
        style={{
          display: showBoard ? 'none' : 'block',
        }}
      >
        <CakeView onBlown={handleBlown} />
      </section>

      {/* Board (visible after candles blown, persists across reloads) */}
      {showBoard && (
        <div
          ref={boardRef}
          style={{ animation: 'fade-up 0.7s ease forwards' }}
        >
          <Board messages={initialMessages} />
          <AddMessageModal />
        </div>
      )}

      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
