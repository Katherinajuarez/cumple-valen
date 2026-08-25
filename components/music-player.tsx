'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX } from 'lucide-react'

interface MusicPlayerProps {
  title: string
  artist: string
  playing: boolean
  muted: boolean
  onTogglePlay: () => void
  onToggleMute: () => void
}

export function MusicPlayer({ title, artist, playing, muted, onTogglePlay, onToggleMute }: MusicPlayerProps) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  // Close panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('touchstart', handler)
    }
  }, [])

  return (
    <div className="music-player" ref={wrapperRef}>
      {/* Square disc button — tap to toggle panel */}
      <button
        className="player-disc-btn"
        onClick={() => setOpen(o => !o)}
        aria-label="Abrir reproductor de música"
        aria-expanded={open}
      >
        <div className={`vinyl ${playing ? 'vinyl--spin' : ''}`} aria-hidden="true">
          <div className="vinyl-center" />
          <div className="vinyl-ring" />
          <div className="vinyl-ring vinyl-ring--2" />
        </div>
        {playing && <span className="player-playing-dot" aria-hidden="true" />}
      </button>

      {/* Dropdown panel */}
      <div
        className={`player-panel ${open ? 'player-panel--open' : ''}`}
        aria-hidden={!open}
      >
        {/* Track info */}
        <div className="player-info">
          <span className="player-title">{title}</span>
          <span className="player-artist">{artist}</span>
        </div>

        {/* Controls */}
        <div className="player-controls">
          <button
            onClick={onTogglePlay}
            aria-label={playing ? 'Pausar' : 'Reproducir'}
            className="player-btn player-btn--play"
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button onClick={onToggleMute} aria-label={muted ? 'Activar audio' : 'Silenciar'} className="player-btn">
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>
      </div>
    </div>
  )
}
