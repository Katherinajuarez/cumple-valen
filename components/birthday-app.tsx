'use client'

import { useRef, useState } from 'react'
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

export function BirthdayApp({ initialMessages }: BirthdayAppProps) {
  const [boardVisible, setBoardVisible] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null)

  // Clean up the old persistence key that was locking users into the board view
  if (typeof window !== 'undefined') {
    try { localStorage.removeItem('valen-board-unlocked') } catch {}
  }

  const handleBlown = () => {
    setBoardVisible(true)
    // Give React a tick to render the board before scrolling
    setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  return (
    <div className="checkered-bg">
      <MusicPlayer />

      {/* Cake — always rendered, scroll back up to see it again */}
      <section aria-label="Pastel de cumpleaños">
        <CakeView onBlown={handleBlown} />
      </section>

      {/* Board — appears below the cake after candles are blown */}
      <div
        ref={boardRef}
        style={{
          opacity: boardVisible ? 1 : 0,
          pointerEvents: boardVisible ? 'auto' : 'none',
          transition: 'opacity 0.7s ease',
          minHeight: boardVisible ? 'auto' : 0,
          overflow: boardVisible ? 'visible' : 'hidden',
          maxHeight: boardVisible ? 'none' : 0,
        }}
        aria-hidden={!boardVisible}
      >
        <Board messages={initialMessages} />
        <AddMessageModal />
      </div>
    </div>
  )
}
