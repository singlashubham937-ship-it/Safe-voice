import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Mic, MicOff, Save, ArrowLeft, Type, Info, ChevronLeft, ChevronRight, Video, VideoOff, Circle, Square, Trash2, RefreshCw } from 'lucide-react'
import { sessionApi } from '../api'
import { INDIA_LANGUAGES } from '../constants/languages'

const PLACEHOLDER = `Take your time. Start wherever feels right.

You might describe what happened, when it happened, who was involved, and how it made you feel.

There's no right or wrong way to tell your story. Every detail matters, even the ones that feel small.

आप हिंदी में भी बोल सकते हैं — रिपोर्ट अंग्रेजी में बनेगी।
आप कोई भी भारतीय भाषा में बोल सकते हैं।`

function LanguageScrollBar({ selected, onSelect }) {
  const scrollRef = useRef(null)

  function scroll(dir) {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 200, behavior: 'smooth' })
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%', marginBottom: '0.75rem' }}>
      <button
        onClick={() => scroll(-1)}
        style={{ flexShrink: 0, background: 'white', border: '1px solid var(--border)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
      >
        <ChevronLeft size={15} />
      </button>

      <div
        ref={scrollRef}
        style={{
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          flex: 1,
          padding: '4px 2px',
        }}
      >
        {INDIA_LANGUAGES.map(lang => (
          <button
            key={lang.code}
            onClick={() => onSelect(lang)}
            title={lang.native}
            style={{
              flexShrink: 0,
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: '0.78rem',
              fontWeight: 600,
              border: '1px solid',
              cursor: 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
              fontFamily: 'inherit',
              borderColor: selected.code === lang.code ? 'var(--green-accent)' : 'var(--border)',
              background: selected.code === lang.code ? 'var(--green-accent)' : 'transparent',
              color: selected.code === lang.code ? '#fff' : 'var(--text-muted)',
            }}
          >
            {lang.label} <span style={{ opacity: 0.65, fontSize: '0.7rem', marginLeft: 2 }}>{lang.native}</span>
          </button>
        ))}
      </div>

      <button
        onClick={() => scroll(1)}
        style={{ flexShrink: 0, background: 'white', border: '1px solid var(--border)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  )
}

// =================== VIDEO RECORDER COMPONENT ===================
function VideoStoryRecorder({ onTranscriptReady }) {
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const recognitionRef = useRef(null)

  const [recording, setRecording] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [processing, setProcessing] = useState(false)
  const [videoBlob, setVideoBlob] = useState(null)
  const [videoURL, setVideoURL] = useState(null)
  const [lang, setLang] = useState(INDIA_LANGUAGES.find(l => l.code === 'en-IN') || INDIA_LANGUAGES[3])
  const streamRef = useRef(null)

  useEffect(() => {
    return () => {
      stopAll()
    }
  }, [])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
      }
      setCameraOn(true)
      toast.success('Camera ready! Press Record to start your story.')
    } catch (err) {
      toast.error('Could not access camera/microphone. Please allow permissions.')
    }
  }

  function stopAll() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
      recognitionRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOn(false)
    setRecording(false)
  }

  function startRecording() {
    if (!streamRef.current) { toast.warning('Start camera first'); return }

    chunksRef.current = []
    const mr = new MediaRecorder(streamRef.current, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' })
    mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      setVideoBlob(blob)
      setVideoURL(URL.createObjectURL(blob))
    }
    mr.start()
    mediaRecorderRef.current = mr

    // Start live speech recognition
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SR) {
      const r = new SR()
      r.continuous = true
      r.interimResults = true
      r.lang = lang.code
      let finalText = transcript
      r.onresult = (e) => {
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += (finalText ? ' ' : '') + e.results[i][0].transcript
          else interim = e.results[i][0].transcript
        }
        setTranscript(finalText)
        setInterimText(interim)
      }
      r.onerror = () => {}
      r.onend = () => setInterimText('')
      r.start()
      recognitionRef.current = r
    } else {
      toast.warning('Live transcription not available in this browser. Your video is still being recorded.')
    }

    setRecording(true)
    toast.info('🔴 Recording started — tell your story…')
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
    }
    setInterimText('')
    setRecording(false)
    toast.success('Recording stopped. Review your transcript below.')
  }

  function deleteRecording() {
    if (videoURL) URL.revokeObjectURL(videoURL)
    setVideoBlob(null)
    setVideoURL(null)
    setTranscript('')
    setInterimText('')
    chunksRef.current = []
    toast.info('Recording deleted.')
  }

  function useTranscript() {
    const full = (transcript + (interimText ? ' ' + interimText : '')).trim()
    if (!full) {
      toast.warning('No transcript detected. Please try again or switch to text mode.')
      return
    }
    onTranscriptReady(full)
    toast.success('Story transcript loaded! You can now review and save.')
  }

  return (
    <div>
      {/* Language selector */}
      <LanguageScrollBar selected={lang} onSelect={l => { setLang(l); toast.info(`Recognition: ${l.label}`, { autoClose: 1000 }) }} />

      <div className="video-recorder-container" style={{ marginBottom: '1rem' }}>
        {/* Video preview — shows camera feed or playback */}
        <video
          ref={videoRef}
          src={!cameraOn && videoURL ? videoURL : undefined}
          controls={!cameraOn && !!videoURL}
          autoPlay={cameraOn}
          playsInline
          className="video-preview"
          style={{ background: '#f0faf4', minHeight: 220 }}
        />

        {/* Controls */}
        <div className="video-controls">
          {!cameraOn && !videoURL && (
            <button onClick={startCamera} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Video size={18} /> Open Camera
            </button>
          )}

          {cameraOn && !recording && (
            <>
              <button onClick={startRecording} className="record-btn record-btn-start">
                <Circle size={16} style={{ fill: 'white', stroke: 'white' }} /> Start Recording
              </button>
              <button onClick={stopAll} className="btn btn-secondary btn-sm">
                <VideoOff size={15} /> Close Camera
              </button>
            </>
          )}

          {cameraOn && recording && (
            <button onClick={stopRecording} className="record-btn record-btn-stop">
              <div className="rec-dot" /> Stop Recording
            </button>
          )}

          {recording && (
            <span style={{ fontSize: '0.82rem', color: '#e53e3e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              🔴 Recording in {lang.label}…
            </span>
          )}

          {videoURL && !cameraOn && (
            <button onClick={deleteRecording} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Trash2 size={14} /> Delete Recording
            </button>
          )}
        </div>
      </div>

      {/* Live Transcript Box */}
      {(transcript || interimText || videoURL) && (
        <div>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>
            Live Transcript
          </div>
          <div className="transcription-box">
            {transcript}
            {interimText && <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}> {interimText}</span>}
            {!transcript && !interimText && <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Transcript will appear here as you speak…</span>}
          </div>

          {(transcript || interimText) && (
            <div style={{ display: 'flex', gap: 10, marginTop: '1rem', justifyContent: 'flex-end' }}>
              <button onClick={deleteRecording} className="btn btn-danger btn-sm">
                <Trash2 size={14} /> Clear All
              </button>
              <button onClick={useTranscript} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RefreshCw size={15} /> Use This Transcript
              </button>
            </div>
          )}
        </div>
      )}

      {!cameraOn && !videoURL && (
        <div style={{ background: 'rgba(56,161,105,0.06)', border: '1px solid rgba(56,161,105,0.15)', borderRadius: 10, padding: '0.85rem 1rem', marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <Info size={14} style={{ color: 'var(--green-accent)', display: 'inline', marginRight: 6 }} />
          Open your camera, then press <strong>Start Recording</strong>. As you tell your story, it will be transcribed in real-time. When done, click <strong>Use This Transcript</strong> to load it into your session.
        </div>
      )}
    </div>
  )
}

// =================== MAIN NEW SESSION PAGE ===================
export default function NewSession() {
  const [title, setTitle] = useState('')
  const [narrative, setNarrative] = useState('')
  const [inputMode, setInputMode] = useState('text') // 'text' | 'voice' | 'video'
  const [isPublic, setIsPublic] = useState(false)

  const [listening, setListening] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lang, setLang] = useState(INDIA_LANGUAGES.find(l => l.code === 'en-IN') || INDIA_LANGUAGES[3])
  const recognitionRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    return () => { if (recognitionRef.current) recognitionRef.current.stop() }
  }, [])

  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { toast.warning('Speech recognition is not supported in this browser. Try Chrome.'); return }

    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang.code
    recognitionRef.current = recognition

    let finalTranscript = narrative

    recognition.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) {
          finalTranscript += (finalTranscript ? ' ' : '') + t
        } else {
          interim = t
        }
      }
      setNarrative(finalTranscript + (interim ? ' ' + interim : ''))
    }

    recognition.onerror = (e) => {
      toast.error('Voice input error: ' + e.error)
      setListening(false)
    }

    recognition.onend = () => setListening(false)

    recognition.start()
    setListening(true)
    toast.info(`Listening in ${lang.label} (${lang.native})…`, { autoClose: 2000 })
  }

  function handleLangSelect(option) {
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
    }
    setLang(option)
    toast.info(`Voice: ${option.label} — ${option.native}`, { autoClose: 1500 })
  }

  async function handleSave() {
    if (!narrative.trim()) { toast.warning('Please write, speak, or record your story before saving.'); return }
    setSaving(true)
    try {
      // 1. Create the session
      const { data } = await sessionApi.create({
        title: title.trim() || `Session — ${new Date().toLocaleDateString()}`,
        raw_narrative: narrative,
        is_public: isPublic
      })
      
      // 2. Automatically trigger analysis since the button says "Finalize & Analyze Story"
      // Show explicit toast so user knows what's happening
      toast.info('Session saved safely. Now analyzing...')
      
      try {
        await sessionApi.analyze(data.id)
        toast.success('Analysis complete!')
        navigate(`/sessions/${data.id}/report`)
      } catch (err) {
        // If analysis fails (e.g. narrative too short), just go to session view
        toast.warning(err.response?.data?.error || 'Analysis could not be completed at this time.')
        navigate(`/sessions/${data.id}`)
      }

    } catch {
      toast.error('Failed to save. Is the backend running?')
      setSaving(false)
    }
    // Note: intentionally skipping setSaving(false) on success to keep loader visible during navigation
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm mb-3">
        <ArrowLeft size={15} /> Back
      </button>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', padding: '0 1rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.4rem', marginBottom: '0.25rem' }}>New Story</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Tell your story in your own words. Take your time.
          </p>
        </div>
      </div>

      <div
        className="glass animate-in"
        style={{
          borderRadius: 24,
          padding: '2.5rem',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid var(--border-bright)',
          boxShadow: '0 4px 24px rgba(45, 138, 85, 0.08)',
          background: 'rgba(255,255,255,0.92)'
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="form-group">
            <label className="form-label">Story Title (optional)</label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Incident at workplace — March 2023" />
          </div>

          <div className="animate-in">
              {/* Input Mode Tabs */}
              <div className="input-mode-tabs">
                <button
                  className={`input-mode-tab ${inputMode === 'text' ? 'active' : ''}`}
                  onClick={() => { setInputMode('text'); if (listening) { recognitionRef.current?.stop(); setListening(false) } }}
                >
                  <Type size={16} /> Type Story
                </button>
                <button
                  className={`input-mode-tab ${inputMode === 'voice' ? 'active' : ''}`}
                  onClick={() => { setInputMode('voice'); if (listening) { recognitionRef.current?.stop(); setListening(false) } }}
                >
                  <Mic size={16} /> Voice Input
                </button>
                <button
                  className={`input-mode-tab ${inputMode === 'video' ? 'active' : ''}`}
                  onClick={() => { setInputMode('video'); if (listening) { recognitionRef.current?.stop(); setListening(false) } }}
                >
                  <Video size={16} /> Record Video
                </button>
              </div>

              {/* TEXT MODE */}
              {inputMode === 'text' && (
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Type size={13} /> Your Narrative
                  </label>
                  <textarea
                    className="form-textarea narrative-area"
                    placeholder={PLACEHOLDER}
                    value={narrative}
                    onChange={e => setNarrative(e.target.value)}
                    rows={14}
                  />
                  <div className="text-xs text-muted mt-1" style={{ textAlign: 'right' }}>
                    {narrative.trim().split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>
              )}

              {/* VOICE MODE */}
              {inputMode === 'voice' && (
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mic size={13} /> Voice Narrative
                  </label>

                  <LanguageScrollBar selected={lang} onSelect={handleLangSelect} />

                  <div className="voice-bar">
                    <button
                      className={`mic-btn ${listening ? 'listening' : ''}`}
                      onClick={toggleVoice}
                      title={listening ? 'Stop recording' : `Start voice input in ${lang.label}`}
                    >
                      {listening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                    <span className={`voice-status ${listening ? 'active' : ''}`}>
                      {listening
                        ? `🔴 Recording in ${lang.label} (${lang.native})… click to stop`
                        : `🎙️ Click mic to speak in ${lang.label} · ${lang.native}`}
                    </span>
                    {listening && (
                      <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                        {[1,2,3,4].map(i => (
                          <div key={i} style={{ width: 3, background: 'var(--danger)', borderRadius: 2, animation: `pulse ${0.5 + i*0.1}s ease infinite`, height: `${8 + i*4}px` }} />
                        ))}
                      </div>
                    )}
                  </div>

                  <textarea
                    className="form-textarea narrative-area"
                    placeholder={PLACEHOLDER}
                    value={narrative}
                    onChange={e => setNarrative(e.target.value)}
                    rows={12}
                  />
                  <div className="text-xs text-muted mt-1" style={{ textAlign: 'right' }}>
                    {narrative.trim().split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>
              )}

              {/* VIDEO MODE */}
              {inputMode === 'video' && (
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Video size={13} /> Video Story Recording
                  </label>
                  <VideoStoryRecorder onTranscriptReady={(text) => {
                    setNarrative(text)
                    setInputMode('text')
                    toast.success('Transcript ready! Review and save your story.')
                  }} />
                  {narrative && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(56,161,105,0.06)', borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Current Transcript</div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{narrative.slice(0, 300)}{narrative.length > 300 ? '…' : ''}</p>
                    </div>
                  )}
                </div>
              )}

              <div style={{ background: 'rgba(56,161,105,0.06)', border: '1px solid rgba(56,161,105,0.15)', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', gap: 8 }}>
                <Info size={15} style={{ color: 'var(--green-accent)', flexShrink: 0, marginTop: 2 }} />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  Speak, type or record in your native language. AI will handle the translation and analysis.
                </p>
              </div>

              {/* Privacy Toggle (Radio Buttons) */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                  <label 
                    style={{ 
                      display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', 
                      fontSize: '0.95rem', fontWeight: !isPublic ? 600 : 500, color: !isPublic ? 'var(--text-primary)' : 'var(--text-secondary)',
                      padding: '8px 12px', borderRadius: '8px', background: !isPublic ? 'rgba(56,161,105,0.08)' : 'transparent', border: !isPublic ? '1px solid rgba(56,161,105,0.3)' : '1px solid transparent'
                    }}
                  >
                    <input 
                      type="radio" 
                      name="privacy" 
                      checked={!isPublic} 
                      onChange={() => setIsPublic(false)} 
                      style={{ accentColor: 'var(--green-accent)', transform: 'scale(1.2)' }}
                    />
                    🔒 Keep Private (Diary)
                  </label>

                  <label 
                    style={{ 
                      display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', 
                      fontSize: '0.95rem', fontWeight: isPublic ? 600 : 500, color: isPublic ? 'var(--text-primary)' : 'var(--text-secondary)',
                      padding: '8px 12px', borderRadius: '8px', background: isPublic ? 'rgba(56,161,105,0.08)' : 'transparent', border: isPublic ? '1px solid rgba(56,161,105,0.3)' : '1px solid transparent'
                    }}
                  >
                    <input 
                      type="radio" 
                      name="privacy" 
                      checked={isPublic} 
                      onChange={() => setIsPublic(true)} 
                      style={{ accentColor: 'var(--green-accent)', transform: 'scale(1.2)' }}
                    />
                    🌍 Share Publicly
                  </label>
                </div>
                {isPublic && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '8px 0 0 12px', lineHeight: 1.5 }}>
                    Your story will be anonymized by AI (names/locations removed) and shared on the Survivor Stories page to help others.
                  </p>
                )}
                {!isPublic && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '8px 0 0 12px', lineHeight: 1.5 }}>
                    Your story remains 100% private. Only you can view it in My Stories, even if someone else logs in on this device with their account.
                  </p>
                )}
              </div>

              {saving && (
                <div style={{ background: 'rgba(45,106,79,0.1)', border: '1px solid rgba(82,183,136,0.3)', borderRadius: 10, padding: '1rem', marginBottom: '1rem', display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div className="spinner" style={{ width: 24, height: 24 }} />
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--green-accent)' }}>AI is thinking… Processing your narrative</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Simulating network request and extracting details... depending on length, this can take a few seconds.</div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  <Save size={16} /> {saving ? 'Thinking & Analyzing…' : 'Finalize & Analyze Story'}
                </button>
              </div>
            </div>
        </div>
      </div>
    </div>
  )
}
