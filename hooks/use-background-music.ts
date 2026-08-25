'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Centralized background-music controller.
 * The <audio> element lives here so `play()` can be invoked directly inside
 * a user-gesture handler (e.g. the welcome screen's button onClick) — this is
 * required by browser autoplay policies. The visual widget (MusicPlayer) is
 * purely presentational and receives state + actions as props.
 */
export function useBackgroundMusic(src: string, volume = 0.35) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const audio = new Audio(src)
    audio.loop = true
    audio.volume = volume
    audio.preload = 'auto'
    audio.addEventListener('canplaythrough', () => setReady(true))
    audioRef.current = audio
    return () => {
      audio.pause()
      audioRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  // Call synchronously inside a click handler to satisfy autoplay policy
  const play = () => {
    const audio = audioRef.current
    if (!audio) return
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
  }

  const pause = () => {
    audioRef.current?.pause()
    setPlaying(false)
  }

  const togglePlay = () => {
    if (playing) pause()
    else play()
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setMuted(audio.muted)
  }

  return { playing, muted, ready, play, pause, togglePlay, toggleMute }
}
