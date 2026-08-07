'use client'

import { useRef, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'

const TRACKS = [
  { title: 'Happy Birthday', artist: 'Classic', src: '' },
]

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [spin, setSpin] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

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

  const track = TRACKS[trackIndex]

  return (
    <div className="music-player" aria-label="Reproductor de música">
      <audio ref={audioRef} src={track.src} loop />

      {/* Vinyl disc */}
      <div className={`vinyl ${spin ? 'vinyl--spin' : ''}`} aria-hidden="true">
        <div className="vinyl-center" />
        <div className="vinyl-ring" />
        <div className="vinyl-ring vinyl-ring--2" />
      </div>

      {/* Track info */}
      <div className="player-info">
        <span className="player-title">{track.title}</span>
        <span className="player-artist">{track.artist}</span>
      </div>

      {/* Controls */}
      <div className="player-controls">
        <button onClick={prev} aria-label="Anterior" className="player-btn">
          <SkipBack size={14} />
        </button>
        <button onClick={togglePlay} aria-label={playing ? 'Pausar' : 'Reproducir'} className="player-btn player-btn--play">
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button onClick={next} aria-label="Siguiente" className="player-btn">
          <SkipForward size={14} />
        </button>
        <button onClick={toggleMute} aria-label={muted ? 'Activar audio' : 'Silenciar'} className="player-btn">
          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
      </div>
    </div>
  )
}
