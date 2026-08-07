'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { Mic, MicOff, Wind } from 'lucide-react'

interface CakeViewProps {
  onBlown: () => void
}

const CANDLE_COUNT = 20

export function CakeView({ onBlown }: CakeViewProps) {
  const [blownCandles, setBlownCandles] = useState<Set<number>>(new Set())
  const [listening, setListening] = useState(false)
  const [micError, setMicError] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number>(0)
  const streamRef = useRef<MediaStream | null>(null)

  const allBlown = blownCandles.size >= CANDLE_COUNT

  const fireConfetti = useCallback(() => {
    const duration = 2500
    const end = Date.now() + duration
    const colors = ['#fda4af', '#c4b5fd', '#86efac', '#fde68a', '#fbcfe8']
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      })
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      })
      if (Date.now() < end) requestAnimationFrame(frame)
      else setTimeout(onBlown, 600)
    }
    frame()
  }, [onBlown])

  useEffect(() => {
    if (allBlown) {
      stopMic()
      fireConfetti()
    }
  }, [allBlown, fireConfetti])

  const stopMic = () => {
    cancelAnimationFrame(animFrameRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
    audioCtxRef.current?.close()
    audioCtxRef.current = null
    setListening(false)
  }

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const ctx = new AudioContext()
      audioCtxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser
      setListening(true)
      setMicError(false)

      const data = new Uint8Array(analyser.frequencyBinCount)
      let burstFrames = 0

      const detect = () => {
        analyser.getByteFrequencyData(data)
        const avg = data.slice(0, 20).reduce((a, b) => a + b, 0) / 20
        if (avg > 60) {
          burstFrames++
          if (burstFrames > 3) {
            setBlownCandles(prev => {
              if (prev.size >= CANDLE_COUNT) return prev
              const next = new Set(prev)
              next.add(prev.size)
              return next
            })
            burstFrames = 0
          }
        } else {
          burstFrames = 0
        }
        animFrameRef.current = requestAnimationFrame(detect)
      }
      detect()
    } catch {
      setMicError(true)
    }
  }

  const blowAll = () => {
    const all = new Set<number>()
    for (let i = 0; i < CANDLE_COUNT; i++) all.add(i)
    setBlownCandles(all)
  }

  useEffect(() => () => stopMic(), [])

  return (
    <div className="cake-view">
      <p className="cake-subtitle">Feliz cumple,</p>
      <h1 className="cake-title">Valen</h1>

      {/* Cake illustration */}
      <div className="cake-wrapper">
        <svg
          className="cake-svg"
          viewBox="0 0 320 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Pastel de cumpleaños"
          role="img"
        >
          {/* Plate */}
          <ellipse cx="160" cy="240" rx="130" ry="14" fill="#f0e6ff" />
          {/* Layer 3 (bottom) */}
          <rect x="42" y="180" width="236" height="56" rx="8" fill="#fda4af" />
          <ellipse cx="160" cy="180" rx="118" ry="14" fill="#fecdd3" />
          {/* Layer 2 */}
          <rect x="62" y="128" width="196" height="52" rx="8" fill="#c4b5fd" />
          <ellipse cx="160" cy="128" rx="98" ry="13" fill="#ddd6fe" />
          {/* Layer 1 (top) */}
          <rect x="82" y="84" width="156" height="44" rx="8" fill="#fde68a" />
          <ellipse cx="160" cy="84" rx="78" ry="12" fill="#fef9c3" />
          {/* Frosting drips layer 2 */}
          {[80, 110, 140, 170, 200, 230].map(x => (
            <path
              key={x}
              d={`M${x} 128 Q${x + 7} 145 ${x + 4} 155`}
              stroke="#f5f3ff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
          {/* Frosting drips layer 1 */}
          {[95, 125, 155, 185, 215].map(x => (
            <path
              key={x}
              d={`M${x} 84 Q${x + 6} 97 ${x + 3} 106`}
              stroke="#fffbeb"
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          {/* Candles */}
          {Array.from({ length: CANDLE_COUNT }).map((_, i) => {
            const totalWidth = 156
            const step = totalWidth / (CANDLE_COUNT - 1)
            const cx = 82 + i * step
            const blown = blownCandles.has(i)
            return (
              <g key={i}>
                <rect
                  x={cx - 4}
                  y={blown ? 55 : 52}
                  width={8}
                  height={blown ? 29 : 32}
                  rx={3}
                  fill={i % 3 === 0 ? '#fda4af' : i % 3 === 1 ? '#c4b5fd' : '#86efac'}
                />
                {!blown && (
                  <>
                    <ellipse cx={cx} cy={52} rx={4} ry={6} fill="#fde68a" className="flame-glow" />
                    <ellipse cx={cx} cy={49} rx={2.5} ry={4} fill="#fb923c" className="flame-inner" />
                  </>
                )}
                {blown && (
                  <line
                    x1={cx}
                    y1={55}
                    x2={cx + 4}
                    y2={48}
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeLinecap="round"
                  />
                )}
              </g>
            )
          })}
        </svg>

        {/* Progress */}
        <div className="candles-progress">
          <div
            className="candles-bar"
            style={{ width: `${(blownCandles.size / CANDLE_COUNT) * 100}%` }}
          />
        </div>
        <p className="candles-label">
          {blownCandles.size} / {CANDLE_COUNT} velas apagadas
        </p>
      </div>

      {/* Controls */}
      <div className="cake-controls">
        {!listening ? (
          <button
            className="btn-mic"
            onClick={startListening}
            aria-label="Activar micrófono para soplar"
          >
            <Mic size={18} />
            <span>Sopla con el mic</span>
          </button>
        ) : (
          <button className="btn-mic btn-mic--active" onClick={stopMic} aria-label="Detener micrófono">
            <MicOff size={18} />
            <span>Escuchando...</span>
          </button>
        )}
        <button className="btn-blow" onClick={blowAll} aria-label="Soplar todas las velas">
          <Wind size={18} />
          <span>Soplar todas</span>
        </button>
      </div>

      {micError && (
        <p className="mic-error" role="alert">
          No se pudo acceder al micrófono. Usa el botón manual.
        </p>
      )}
    </div>
  )
}
