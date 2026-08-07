'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { Mic, MicOff, Wind } from 'lucide-react'

interface CakeViewProps {
  onBlown: () => void
}

const CANDLE_COUNT = 23

export function CakeView({ onBlown }: CakeViewProps) {
  const [blownCandles, setBlownCandles] = useState<Set<number>>(new Set())
  const [listening, setListening] = useState(false)
  const [micError, setMicError] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number>(0)
  const streamRef = useRef<MediaStream | null>(null)
  const blownRef = useRef(false)

  const allBlown = blownCandles.size >= CANDLE_COUNT

  const fireConfetti = useCallback(() => {
    const duration = 2800
    const end = Date.now() + duration
    const colors = ['#fda4af', '#c4b5fd', '#86efac', '#fde68a', '#fbcfe8']
    const frame = () => {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors })
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors })
      if (Date.now() < end) requestAnimationFrame(frame)
      else setTimeout(onBlown, 600)
    }
    frame()
  }, [onBlown])

  useEffect(() => {
    if (allBlown && !blownRef.current) {
      blownRef.current = true
      stopMic()
      fireConfetti()
    }
  }, [allBlown, fireConfetti])

  const stopMic = () => {
    cancelAnimationFrame(animFrameRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
    audioCtxRef.current?.close().catch(() => {})
    audioCtxRef.current = null
    analyserRef.current = null
    setListening(false)
  }

  const startListening = async () => {
    try {
      setMicError(false)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      streamRef.current = stream

      // Resume if suspended (browser policy requires user gesture first)
      const ctx = new AudioContext()
      if (ctx.state === 'suspended') await ctx.resume()
      audioCtxRef.current = ctx

      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.3
      source.connect(analyser)
      analyserRef.current = analyser
      setListening(true)

      // Use time-domain RMS — much more reliable for blow detection than frequency data
      const timeDomain = new Uint8Array(analyser.fftSize)
      let consecutiveBlowFrames = 0
      const BLOW_RMS_THRESHOLD = 18   // amplitude above silence (0–128 scale)
      const FRAMES_TO_BLOW_ONE = 6    // sustained frames before blowing a candle

      const detect = () => {
        analyser.getByteTimeDomainData(timeDomain)

        // Compute RMS (root mean square) of the signal deviation from 128 (silence)
        let sumSq = 0
        for (let i = 0; i < timeDomain.length; i++) {
          const dev = timeDomain[i] - 128
          sumSq += dev * dev
        }
        const rms = Math.sqrt(sumSq / timeDomain.length)

        if (rms > BLOW_RMS_THRESHOLD) {
          consecutiveBlowFrames++
          if (consecutiveBlowFrames >= FRAMES_TO_BLOW_ONE) {
            consecutiveBlowFrames = 0
            setBlownCandles(prev => {
              if (prev.size >= CANDLE_COUNT) return prev
              const next = new Set(prev)
              next.add(prev.size)
              return next
            })
          }
        } else {
          consecutiveBlowFrames = 0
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

  // Candle layout: distribute 23 candles across the top tier
  // Row 1 (top): 8 candles, Row 2 (mid): 8 candles, Row 3 (bottom): 7 candles — visual rows across layers
  // For simplicity keep them in a single row across the top layer, tighter spacing
  const candlePositions = Array.from({ length: CANDLE_COUNT }, (_, i) => {
    const totalWidth = 148
    const step = totalWidth / (CANDLE_COUNT - 1)
    return 86 + i * step
  })

  return (
    <div className="cake-view">
      <p className="cake-subtitle">Feliz cumple,</p>
      <h1 className="cake-title">Valen</h1>

      <div className="cake-wrapper">
        <svg
          className="cake-svg"
          viewBox="0 0 320 270"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Pastel de cumpleaños con 23 velas"
          role="img"
        >
          {/* Plate */}
          <ellipse cx="160" cy="248" rx="132" ry="14" fill="#f0e6ff" />
          {/* Layer 3 (bottom) */}
          <rect x="40" y="188" width="240" height="56" rx="8" fill="#fda4af" />
          <ellipse cx="160" cy="188" rx="120" ry="14" fill="#fecdd3" />
          {/* Layer 2 */}
          <rect x="60" y="136" width="200" height="52" rx="8" fill="#c4b5fd" />
          <ellipse cx="160" cy="136" rx="100" ry="13" fill="#ddd6fe" />
          {/* Layer 1 (top) */}
          <rect x="84" y="90" width="152" height="46" rx="8" fill="#fde68a" />
          <ellipse cx="160" cy="90" rx="76" ry="12" fill="#fef9c3" />

          {/* Frosting drips layer 2 */}
          {[78, 105, 132, 159, 186, 213, 240].map(x => (
            <path
              key={x}
              d={`M${x} 136 Q${x + 7} 150 ${x + 4} 160`}
              stroke="#f5f3ff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
          {/* Frosting drips layer 1 */}
          {[96, 120, 144, 168, 192, 216].map(x => (
            <path
              key={x}
              d={`M${x} 90 Q${x + 5} 101 ${x + 3} 110`}
              stroke="#fffbeb"
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}

          {/* Decorative dots on layers */}
          {[55, 85, 115, 145, 175, 205, 235, 265].map(x => (
            <circle key={x} cx={x} cy="215" r="3" fill="#fecdd3" opacity="0.7" />
          ))}
          {[70, 100, 130, 160, 190, 220, 250].map(x => (
            <circle key={x} cx={x} cy="163" r="2.5" fill="#ddd6fe" opacity="0.7" />
          ))}

          {/* Candles — 23 candles on the top tier */}
          {candlePositions.map((cx, i) => {
            const blown = blownCandles.has(i)
            const candleColor = i % 3 === 0 ? '#fda4af' : i % 3 === 1 ? '#c4b5fd' : '#86efac'
            const candleY = 90
            const candleH = 28

            return (
              <g key={i}>
                {/* Candle body */}
                <rect
                  x={cx - 3}
                  y={candleY - candleH}
                  width={6}
                  height={candleH}
                  rx={2}
                  fill={candleColor}
                />
                {/* Wick */}
                <line
                  x1={cx}
                  y1={candleY - candleH}
                  x2={cx}
                  y2={candleY - candleH - 3}
                  stroke="#78716c"
                  strokeWidth="1"
                  strokeLinecap="round"
                />

                {/* Flame — uses transform-box so scale stays anchored to flame base */}
                {!blown && (
                  <g style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}>
                    {/* Outer flame */}
                    <ellipse
                      cx={cx}
                      cy={candleY - candleH - 8}
                      rx={4}
                      ry={6}
                      fill="#fde68a"
                      className="flame-outer"
                    />
                    {/* Inner flame core */}
                    <ellipse
                      cx={cx}
                      cy={candleY - candleH - 6}
                      rx={2}
                      ry={3.5}
                      fill="#fb923c"
                      className="flame-core"
                    />
                  </g>
                )}

                {/* Smoke when blown */}
                {blown && (
                  <g opacity="0.5">
                    <path
                      d={`M${cx} ${candleY - candleH - 2} Q${cx + 3} ${candleY - candleH - 8} ${cx} ${candleY - candleH - 14}`}
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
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
          No se pudo acceder al micrófono. Permití el acceso o usá el botón manual.
        </p>
      )}
    </div>
  )
}
