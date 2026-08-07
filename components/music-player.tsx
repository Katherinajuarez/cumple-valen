'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'

const TRACKS = [
  { title: 'Happy Birthday', artist: 'Classic', src: '' },
]

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [spin, setSpin] = useState(false)
  const [open, setOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  const track = TRACKS[trackIndex]

  const togglePlay = () => {
    if (!audioRef.current) return
    if (playing) {
      audioRef.current.pause()
      setSpin(false)
    } else {
      audioRef.current.play().catch(() => {})
      setSpin(true)
    }
    setPlaying(p => !p)
  }

  const toggleMute = () => {
    if (audioRef.current) audioRef.current.muted = !muted
    setMuted(m => !m)
  }

  const prev = () => setTrackIndex(i => (i - 1 + TRACKS.length) % TRACKS.length)
  const next = () => setTrackIndex(i => (i + 1) % TRACKS.length)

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
      <audio ref={audioRef} src={track.src} loop />

      {/* Square disc button — tap to toggle panel */}
      <button
        className="player-disc-btn"
        onClick={() => setOpen(o => !o)}
        aria-label="Abrir reproductor de música"
        aria-expanded={open}
      >
        <div className={`vinyl ${spin ? 'vinyl--spin' : ''}`} aria-hidden="true">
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
          <span className="player-title">{track.title}</span>
          <span className="player-artist">{track.artist}</span>
        </div>

        {/* Controls */}
        <div className="player-controls">
          <button onClick={prev} aria-label="Anterior" className="player-btn">
            <SkipBack size={13} />
          </button>
          <button
            onClick={togglePlay}
            aria-label={playing ? 'Pausar' : 'Reproducir'}
            className="player-btn player-btn--play"
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button onClick={next} aria-label="Siguiente" className="player-btn">
            <SkipForward size={13} />
          </button>
          <button onClick={toggleMute} aria-label={muted ? 'Activar audio' : 'Silenciar'} className="player-btn">
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>
      </div>
    </div>
  )
}
