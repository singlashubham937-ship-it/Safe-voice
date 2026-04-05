import { useState, useEffect, useRef, useCallback } from 'react'
import { Wind, Play, Pause, RotateCcw, Volume2, VolumeX, Timer, Sparkles } from 'lucide-react'

const MODES = {
  basic:    { label: 'Basic',    breatheIn: 4, hold: 4, breatheOut: 4, color: '#38a169', gradient: 'linear-gradient(135deg, #38a169, #48bb78)' },
  moderate: { label: 'Moderate', breatheIn: 5, hold: 5, breatheOut: 5, color: '#3182ce', gradient: 'linear-gradient(135deg, #3182ce, #63b3ed)' },
  high:     { label: 'Deep',     breatheIn: 6, hold: 6, breatheOut: 6, color: '#805ad5', gradient: 'linear-gradient(135deg, #805ad5, #b794f4)' },
}

export default function Cooldown() {
  const [mode, setMode] = useState('basic')
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState('idle')        // idle | breatheIn | hold | breatheOut
  const [countdown, setCountdown] = useState(0)
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [cycles, setCycles] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const timerRef = useRef(null)
  const phaseRef = useRef('idle')
  const countdownRef = useRef(0)
  const audioCtxRef = useRef(null)

  const cfg = MODES[mode]
  const totalCycleTime = cfg.breatheIn + cfg.hold + cfg.breatheOut
  const modeRef = useRef(mode)
  modeRef.current = mode

  // Gentle tone using Web Audio API
  const playTone = useCallback((freq = 396, duration = 0.3) => {
    if (!soundOn) return
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + duration)
    } catch {}
  }, [soundOn])

  // Core tick
  useEffect(() => {
    if (!running) return
    timerRef.current = setInterval(() => {
      const m = modeRef.current
      setTotalSeconds(s => s + 1)
      setCountdown(c => {
        const next = c - 1
        if (next > 0) {
          countdownRef.current = next
          return next
        }
        // Phase transition
        const p = phaseRef.current
        if (p === 'breatheIn') {
          phaseRef.current = 'hold'
          setPhase('hold')
          countdownRef.current = MODES[m].hold
          playTone(528, 0.2)
          return MODES[m].hold
        } else if (p === 'hold') {
          phaseRef.current = 'breatheOut'
          setPhase('breatheOut')
          countdownRef.current = MODES[m].breatheOut
          playTone(432, 0.4)
          return MODES[m].breatheOut
        } else {
          // breatheOut finished → new cycle
          phaseRef.current = 'breatheIn'
          setPhase('breatheIn')
          setCycles(cc => cc + 1)
          countdownRef.current = MODES[m].breatheIn
          playTone(396, 0.3)
          return MODES[m].breatheIn
        }
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [running, playTone])

  function handleStart() {
    if (running) {
      setRunning(false)
      return
    }
    phaseRef.current = 'breatheIn'
    setPhase('breatheIn')
    countdownRef.current = cfg.breatheIn
    setCountdown(cfg.breatheIn)
    setRunning(true)
    playTone(396, 0.3)
  }

  function handleReset() {
    setRunning(false)
    clearInterval(timerRef.current)
    setPhase('idle')
    setCountdown(0)
    setTotalSeconds(0)
    setCycles(0)
    phaseRef.current = 'idle'
    countdownRef.current = 0
  }

  function handleModeChange(m) {
    if (running) return
    setMode(m)
    // Reset everything for clean start with new mode
    setPhase('idle')
    setCountdown(0)
    setTotalSeconds(0)
    setCycles(0)
    phaseRef.current = 'idle'
    countdownRef.current = 0
  }

  // Circle animation scale & label
  const getCircleScale = () => {
    if (phase === 'idle') return 1
    const d = MODES[mode]
    if (phase === 'breatheIn') return 1 + 0.6 * ((d.breatheIn - countdown) / d.breatheIn)
    if (phase === 'hold') return 1.6
    if (phase === 'breatheOut') return 1.6 - 0.6 * ((d.breatheOut - countdown) / d.breatheOut)
    return 1
  }

  const phaseLabel = phase === 'breatheIn' ? 'Breathe In' : phase === 'hold' ? 'Hold' : phase === 'breatheOut' ? 'Breathe Out' : 'Ready'
  const phaseEmoji = phase === 'breatheIn' ? '🌬️' : phase === 'hold' ? '✋' : phase === 'breatheOut' ? '💨' : '🧘'
  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="animate-in" style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: '0.5rem' }}>
          <Wind size={28} style={{ color: cfg.color }} />
          <h1 style={{ fontSize: '2.2rem', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>Cooldown</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>
          Take a moment. Breathe. Let your body and mind settle.
        </p>
      </div>

      {/* Mode Selector */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2.5rem' }}>
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => handleModeChange(key)}
            disabled={running}
            style={{
              padding: '0.6rem 1.5rem',
              borderRadius: 50,
              border: mode === key ? `2px solid ${m.color}` : '2px solid var(--border)',
              background: mode === key ? m.gradient : 'transparent',
              color: mode === key ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: running ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              opacity: running && mode !== key ? 0.4 : 1
            }}
          >
            {m.label} ({m.breatheIn}-{m.hold}-{m.breatheOut}s)
          </button>
        ))}
      </div>

      {/* Breathing Circle */}
      <div style={{ position: 'relative', width: 280, height: 280, margin: '0 auto 2.5rem' }}>
        {/* Outer glow rings */}
        <div style={{
          position: 'absolute', inset: -20,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${cfg.color}15 0%, transparent 70%)`,
          transform: `scale(${getCircleScale()})`,
          transition: phase === 'hold' ? 'none' : `transform ${phase === 'breatheIn' ? MODES[mode].breatheIn : MODES[mode].breatheOut}s cubic-bezier(0.4, 0, 0.2, 1)`,
          animation: phase === 'hold' ? 'breathePulse 1.5s ease-in-out infinite' : 'none'
        }} />
        {/* Middle ring */}
        <div style={{
          position: 'absolute', inset: 0,
          borderRadius: '50%',
          border: `3px solid ${cfg.color}25`,
          transform: `scale(${getCircleScale()})`,
          transition: phase === 'hold' ? 'none' : `transform ${phase === 'breatheIn' ? MODES[mode].breatheIn : MODES[mode].breatheOut}s cubic-bezier(0.4, 0, 0.2, 1)`,
          animation: phase === 'hold' ? 'breathePulse 1.5s ease-in-out infinite' : 'none'
        }} />
        {/* Main circle */}
        <div style={{
          position: 'absolute', inset: 20,
          borderRadius: '50%',
          background: cfg.gradient,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${getCircleScale()})`,
          transition: phase === 'hold' ? 'none' : `transform ${phase === 'breatheIn' ? MODES[mode].breatheIn : MODES[mode].breatheOut}s cubic-bezier(0.4, 0, 0.2, 1)`,
          animation: phase === 'hold' ? 'breathePulse 1.5s ease-in-out infinite' : 'none',
          boxShadow: `0 0 ${running ? 60 : 20}px ${cfg.color}40, inset 0 0 30px rgba(255,255,255,0.15)`,
          color: '#fff'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 4 }}>{phaseEmoji}</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '0.03em', textShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
            {phaseLabel}
          </div>
          {running && (
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: 4, fontVariantNumeric: 'tabular-nums', opacity: 0.9 }}>
              {countdown}
            </div>
          )}
        </div>
        {/* Progress ring */}
        {running && (
          <svg width="280" height="280" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
            <circle cx="140" cy="140" r="130" fill="none" stroke={`${cfg.color}18`} strokeWidth="4" />
            <circle
              cx="140" cy="140" r="130" fill="none"
              stroke={cfg.color} strokeWidth="4"
              strokeDasharray={2 * Math.PI * 130}
              strokeDashoffset={2 * Math.PI * 130 * (1 - (countdown / (phase === 'breatheIn' ? MODES[mode].breatheIn : phase === 'hold' ? MODES[mode].hold : MODES[mode].breatheOut)))}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={handleStart} className="btn btn-primary" style={{
          padding: '0.85rem 2.5rem', borderRadius: 50, fontSize: '1rem', fontWeight: 700,
          background: cfg.gradient, minWidth: 160,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
        }}>
          {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {totalSeconds > 0 ? 'Resume' : 'Start'}</>}
        </button>
        <button onClick={handleReset} className="btn btn-secondary" style={{
          padding: '0.85rem 1.5rem', borderRadius: 50, fontSize: '1rem',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <RotateCcw size={16} /> Reset
        </button>
        <button
          onClick={() => setSoundOn(!soundOn)}
          className="btn btn-secondary"
          style={{ padding: '0.85rem 1.2rem', borderRadius: 50 }}
          title={soundOn ? 'Mute sounds' : 'Enable sounds'}
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {/* Session Stats */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: '2rem', padding: '1.25rem', borderRadius: 16,
        background: '#fff', border: '1px solid var(--border)', boxShadow: '0 2px 12px rgba(0,0,0,0.02)'
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 4 }}>
            <Timer size={12} style={{ display: 'inline', marginRight: 4 }} /> Session Time
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: cfg.color, fontVariantNumeric: 'tabular-nums' }}>{formatTime(totalSeconds)}</div>
        </div>
        <div style={{ width: 1, background: 'var(--border)' }} />
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 4 }}>
            <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} /> Cycles Done
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: cfg.color }}>{cycles}</div>
        </div>
        <div style={{ width: 1, background: 'var(--border)' }} />
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 4 }}>
            Mode
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: cfg.color }}>{cfg.label}</div>
        </div>
      </div>

      {/* Tips */}
      <div style={{ marginTop: '2.5rem', padding: '1.5rem', borderRadius: 16, background: 'rgba(56,161,105,0.04)', border: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem', fontSize: '1rem' }}>🌱 Breathing Tips</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', textAlign: 'left' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>Sit comfortably</strong> — relax your shoulders and close your eyes if comfortable.
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>Breathe through your nose</strong> — exhale slowly through your mouth.
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>Focus on the circle</strong> — let the animation guide your natural rhythm.
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong>3-5 minutes daily</strong> — even short sessions reduce anxiety significantly.
          </div>
        </div>
      </div>

      {/* CSS for hold pulse animation */}
      <style>{`
        @keyframes breathePulse {
          0%, 100% { transform: scale(1.6); }
          50% { transform: scale(1.63); }
        }
      `}</style>
    </div>
  )
}
