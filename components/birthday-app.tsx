'use client'

import { useRef, useState } from 'react'
import { CakeView } from './cake-view'
import { Board } from './board'
import { MusicPlayer } from './music-player'
import { WelcomeGate } from './welcome-gate'
import { GuestView } from './guest-view'
import { useBackgroundMusic } from '@/hooks/use-background-music'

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

type Role = 'valen' | 'guest' | null

const MUSIC_SRC = '/audio/musica-fondo.mp3'
const MUSIC_TITLE = 'Feliz cumpleaños'
const MUSIC_ARTIST = 'Música de fondo'

export function BirthdayApp({ initialMessages }: BirthdayAppProps) {
  const [role, setRole] = useState<Role>(null)
  const [boardVisible, setBoardVisible] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null)
  const music = useBackgroundMusic(MUSIC_SRC)

  const handleSelectRole = (selected: 'valen' | 'guest') => {
    // Call play() synchronously inside this click handler so the browser
    // counts it as a user gesture and allows autoplay.
    music.play()
    setRole(selected)
  }

  const handleBack = () => {
    setRole(null)
  }

  const handleBlown = () => {
    setBoardVisible(true)
    setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  return (
    <div className="checkered-bg">
      {role !== null && (
        <MusicPlayer
          title={MUSIC_TITLE}
          artist={MUSIC_ARTIST}
          playing={music.playing}
          muted={music.muted}
          onTogglePlay={music.togglePlay}
          onToggleMute={music.toggleMute}
        />
      )}

      {role === null && <WelcomeGate onSelectRole={handleSelectRole} />}

      {role === 'guest' && <GuestView onBack={handleBack} />}

      {role === 'valen' && (
        <>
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
          </div>
        </>
      )}
    </div>
  )
}
