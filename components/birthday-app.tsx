'use client'

import { useState, useRef } from 'react'
import { CakeView } from './cake-view'
import { Board } from './board'
import { MusicPlayer } from './music-player'
import { AddMessageModal } from './add-message-modal'

interface Message {
  id: number
  author: string
  content: string
  color: string
  createdAt: Date
}

interface BirthdayAppProps {
  initialMessages: Message[]
}

export function BirthdayApp({ initialMessages }: BirthdayAppProps) {
  const [showBoard, setShowBoard] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null)

  const handleBlown = () => {
    setShowBoard(true)
    setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 300)
  }

  return (
    <div className="checkered-bg" style={{ minHeight: '100svh' }}>
      <MusicPlayer />

      {/* Cake screen */}
      <section
        aria-label="Pastel de cumpleaños"
        style={{
          opacity: showBoard ? 0 : 1,
          pointerEvents: showBoard ? 'none' : 'auto',
          transition: 'opacity 0.6s ease',
        }}
      >
        <CakeView onBlown={handleBlown} />
      </section>

      {/* Board (slides in after candles blown) */}
      {showBoard && (
        <div
          ref={boardRef}
          style={{
            animation: 'fade-up 0.7s ease forwards',
          }}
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
