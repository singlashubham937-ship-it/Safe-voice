import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, Download, Edit3, AlertTriangle, CheckCircle, Info, Search, Volume2, Square, Scale, Plus, Mic, MicOff, RefreshCw, ChevronDown, Upload, X, Paperclip, MapPin, Trash2, ExternalLink, Type, Image, FileText, User, ShieldCheck, ArrowDown, Eye, EyeOff } from 'lucide-react'
import { sessionApi, attachmentApi } from '../api'
import { INDIA_LANGUAGES } from '../constants/languages'
import { useAuth } from '../context/AuthContext'

function AddMissingDetails({ sessionId, currentNarrative, onReanalyzed }) {
  const [isOpen, setIsOpen] = useState(false)
  const [addition, setAddition] = useState('')
  const [listening, setListening] = useState(false)
  const [lang, setLang] = useState(INDIA_LANGUAGES.find(l => l.code === 'en-IN') || INDIA_LANGUAGES[3])
  const [submitting, setSubmitting] = useState(false)
  const recognitionRef = useRef(null)
  const scrollRef = useRef(null)

  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { toast.warning('Try Chrome for voice input'); return }
    if (listening) { recognitionRef.current?.stop(); return }
    const r = new SR()
    r.continuous = true
    r.interimResults = true
    r.lang = lang.code
    let final = addition
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += (final ? ' ' : '') + e.results[i][0].transcript
        else interim = e.results[i][0].transcript
      }
      setAddition(final + (interim ? ' ' + interim : ''))
    }
    r.onerror = () => setListening(false)
    r.onend = () => setListening(false)
    r.onstart = () => setListening(true)
    r.start()
    recognitionRef.current = r
    toast.info(`Listening in ${lang.label}…`, { autoClose: 1500 })
  }

  async function handleSubmit() {
    if (!addition.trim()) { toast.warning('Please add some details before submitting.'); return }
    setSubmitting(true)
    try {
      const updatedNarrative = (currentNarrative || '') +
        `\n\n--- ADDITIONAL DETAILS ADDED LATER BY VICTIM ---\n${addition.trim()}`
      await sessionApi.update(sessionId, { raw_narrative: updatedNarrative })
      toast.info('Details saved. Re-analyzing report…')
      await sessionApi.analyze(sessionId)
      toast.success('Report updated with your new details!')
      setAddition('')
      setIsOpen(false)
      onReanalyzed()
    } catch (err) {
      toast.error('Could not save. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--green-accent)', overflow: 'hidden' }}>
      <button
        onClick={() => setIsOpen(o => !o)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem 0', textAlign: 'left' }}
      >
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(56,161,105,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Plus size={18} color="var(--green-accent)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: 'var(--green-primary)', fontSize: '1rem' }}>Add Missing / Correct Details</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Remembered something later? You can safely add it here — for victims only.
          </div>
        </div>
        <ChevronDown size={18} color="var(--text-muted)" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {isOpen && (
        <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
          <div style={{ background: 'rgba(56,161,105,0.07)', border: '1px solid rgba(56,161,105,0.2)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            🔒 <strong style={{ color: 'var(--green-primary)' }}>This section is for you (the victim) only.</strong> Write or speak anything you forgot, remembered differently, or want to correct. Your original story is preserved — these are added as additional notes. The report will be automatically updated.
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: '0.75rem' }}>
            <div ref={scrollRef} style={{ display: 'flex', gap: 5, overflowX: 'auto', scrollbarWidth: 'none', flex: 1, padding: '2px 0' }}>
              {INDIA_LANGUAGES.map(l => (
                <button key={l.code} onClick={() => setLang(l)} title={l.native} style={{ flexShrink: 0, padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600, border: '1px solid', cursor: 'pointer', whiteSpace: 'nowrap', borderColor: lang.code === l.code ? 'var(--green-accent)' : 'var(--border)', background: lang.code === l.code ? 'var(--green-accent)' : 'transparent', color: lang.code === l.code ? '#fff' : 'var(--text-muted)' }}>
                  {l.label} <span style={{ opacity: 0.6, fontSize: '0.62rem' }}>{l.native}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <button
              onClick={toggleVoice}
              style={{ padding: '0.5rem 1rem', borderRadius: 20, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.85rem', background: listening ? '#e53e3e' : 'var(--green-accent)', color: '#fff', transition: 'background 0.2s', fontFamily: 'inherit' }}
            >
              {listening ? <><MicOff size={15} /> Stop</> : <><Mic size={15} /> Speak in {lang.label}</>}
            </button>
            {listening && <span style={{ fontSize: '0.8rem', color: '#e53e3e', display: 'flex', alignItems: 'center', gap: 5 }}>🔴 Recording in {lang.label} ({lang.native})…</span>}
          </div>

          <textarea
            rows={5}
            className="form-textarea"
            placeholder={`What did you remember? Write freely in ${lang.label} or any language you're comfortable with…`}
            value={addition}
            onChange={e => setAddition(e.target.value)}
            style={{ marginBottom: '0.75rem', fontSize: '0.9rem' }}
          />

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => { setIsOpen(false); setAddition('') }}>Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={submitting || !addition.trim()}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.4rem 1.1rem', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', background: submitting ? 'var(--border)' : 'var(--green-accent)', color: '#fff', transition: 'background 0.2s', fontFamily: 'inherit' }}
            >
              <RefreshCw size={14} style={{ animation: submitting ? 'spin 1s linear infinite' : 'none' }} />
              {submitting ? 'Saving & Re-analyzing…' : 'Save & Update Report'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function AddWitness({ sessionId, onAdded }) {
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [details, setDetails] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleAdd() {
    if (!name.trim()) return
    setSaving(true)
    try {
      const text = `Name: ${name}\nDetails: ${details}`
      const blob = new Blob([text], { type: 'text/plain' })
      const file = new File([blob], `Witness_${name}.txt`, { type: 'text/plain' })
      await attachmentApi.upload(sessionId, file, 'witness', null, details || 'Witness Details')
      toast.success('Witness added safely')
      setName('')
      setDetails('')
      setIsOpen(false)
      if (onAdded) onAdded()
    } catch {
      toast.error('Failed to add witness. Check if backend is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid var(--green-primary)' }}>
      <button onClick={() => setIsOpen(!isOpen)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(56,161,105,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Plus size={18} color="var(--green-primary)" />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--green-primary)' }}>Add Witness Information</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Did someone see or hear something?</div>
          </div>
        </div>
        <ChevronDown size={18} color="var(--text-muted)" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {isOpen && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div className="form-group mb-2">
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Witness Name (or identifier)</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Neighbor, Coworker, Rahul..." />
          </div>
          <div className="form-group mb-3">
            <label className="form-label" style={{ fontSize: '0.8rem' }}>What did they witness / Contact Info</label>
            <textarea className="form-textarea" rows={2} value={details} onChange={e => setDetails(e.target.value)} placeholder="e.g. Heard shouting around 10 PM. Phone: 9876543210" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setIsOpen(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={saving || !name.trim()}>
              {saving ? 'Adding...' : 'Save Witness'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Component to upload evidence for a specific search result paragraph
function SearchEvidenceUploader({ sessionId, paragraphIndex, paragraphSnippet, onUploadSuccess }) {
  const [uploading, setUploading] = useState(false)
  const [location, setLocation] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [mode, setMode] = useState('file') // 'file' | 'text' | 'voice'
  const [confirmStep, setConfirmStep] = useState(false) // true = ready to confirm
  const [justSubmitted, setJustSubmitted] = useState(false)
  const fileInputRef = useRef(null)

  // Staged file (selected but not yet uploaded)
  const [stagedFile, setStagedFile] = useState(null)
  const [stagedPreview, setStagedPreview] = useState(null)

  // Text Mode state
  const [textInput, setTextInput] = useState('')

  // Voice Mode state
  const [recordingVoice, setRecordingVoice] = useState(false)
  const [stagedAudio, setStagedAudio] = useState(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])

  // Check if we have staged content ready
  const hasStaged = stagedFile || textInput.trim() || stagedAudio

  async function uploadBlobAsFile(blob, originalName) {
    setUploading(true)
    try {
      const fileExt = originalName.split('.').pop()
      const customFilename = `evidence_${Date.now()}.${fileExt}`
      const file = new File([blob], customFilename, { type: blob.type })
      await attachmentApi.upload(sessionId, file, 'evidence', `para_${paragraphIndex}`, location)
      toast.success('✅ Evidence confirmed & permanently attached to this paragraph!')
      setLocation('')
      setShowForm(false)
      setConfirmStep(false)
      setTextInput('')
      setStagedFile(null)
      setStagedPreview(null)
      setStagedAudio(null)
      setJustSubmitted(true)
      setTimeout(() => setJustSubmitted(false), 4000)
      if (onUploadSuccess) onUploadSuccess()
    } catch (err) {
      toast.error('Failed to upload evidence')
    } finally {
      setUploading(false)
    }
  }

  // File mode: stage file first, don't upload yet
  function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return
    setStagedFile(file)
    setConfirmStep(false)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (ev) => setStagedPreview(ev.target.result)
      reader.readAsDataURL(file)
    } else {
      setStagedPreview(null)
    }
  }

  // Proceed to confirmation step
  function goToConfirm() {
    if (!hasStaged) { toast.warning('Please add evidence first.'); return }
    setConfirmStep(true)
  }

  // Final confirm & submit
  async function handleConfirmSubmit() {
    if (stagedFile) {
      await uploadBlobAsFile(stagedFile, stagedFile.name)
    } else if (textInput.trim()) {
      const blob = new Blob([textInput], { type: 'text/plain' })
      await uploadBlobAsFile(blob, 'text_evidence.txt')
    } else if (stagedAudio) {
      await uploadBlobAsFile(stagedAudio, 'voice_evidence.webm')
    }
  }

  function clearStagedFile() {
    setStagedFile(null)
    setStagedPreview(null)
    setConfirmStep(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function startAudioRecord() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      audioChunksRef.current = []
      mr.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data) }
      mr.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(t => t.stop())
        setStagedAudio(audioBlob)
        setConfirmStep(false)
      }
      mr.start()
      setRecordingVoice(true)
    } catch (e) {
      toast.error('Microphone access denied or error.')
    }
  }

  function stopAudioRecord() {
    if (mediaRecorderRef.current && recordingVoice) {
      mediaRecorderRef.current.stop()
      setRecordingVoice(false)
    }
  }

  // Just-submitted success banner
  if (justSubmitted) {
    return (
      <div style={{
        marginTop: '0.75rem', padding: '0.75rem 1rem', borderRadius: 12,
        background: 'linear-gradient(135deg, rgba(56,161,105,0.12) 0%, rgba(56,161,105,0.05) 100%)',
        border: '1px solid rgba(56,161,105,0.3)',
        display: 'flex', alignItems: 'center', gap: 10,
        animation: 'fadeIn 0.4s ease'
      }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--green-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <ShieldCheck size={16} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--green-primary)', fontSize: '0.88rem' }}>Evidence Confirmed!</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Your evidence is now permanently attached below this paragraph in your report.</div>
        </div>
      </div>
    )
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '0.4rem 0.9rem', borderRadius: 20, marginTop: '0.5rem',
          background: 'var(--green-primary)', border: 'none',
          color: '#fff', fontFamily: 'inherit',
          fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
          transition: 'all 0.2s', boxShadow: '0 4px 10px rgba(56,161,105,0.2)'
        }}
      >
        <Plus size={13} /> Add Evidence to This Paragraph
      </button>
    )
  }

  const tabStyle = (isActive) => ({
    padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderRadius: 6, cursor: 'pointer', border: 'none',
    background: isActive ? 'var(--green-accent)' : 'transparent', color: isActive ? '#fff' : 'var(--text-secondary)',
    fontWeight: isActive ? 700 : 500, display: 'flex', alignItems: 'center', gap: 4
  })

  // ── CONFIRMATION STEP ──
  if (confirmStep && hasStaged) {
    const snippet = paragraphSnippet ? (paragraphSnippet.length > 120 ? paragraphSnippet.slice(0, 120) + '…' : paragraphSnippet) : `Paragraph #${paragraphIndex + 1}`
    return (
      <div style={{
        marginTop: '0.75rem', borderRadius: 14, overflow: 'hidden',
        border: '2px solid var(--green-accent)',
        background: 'linear-gradient(135deg, rgba(56,161,105,0.06) 0%, rgba(255,255,255,0.95) 100%)',
        animation: 'fadeIn 0.3s ease'
      }}>
        {/* Confirm Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-accent) 100%)',
          padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: 10
        }}>
          <ShieldCheck size={20} color="#fff" />
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Confirm Your Evidence</div>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem' }}>Review below, then submit to permanently attach it.</div>
          </div>
        </div>

        <div style={{ padding: '1rem 1.1rem' }}>
          {/* Target paragraph preview */}
          <div style={{
            background: 'rgba(56,161,105,0.05)', borderRadius: 10, padding: '0.7rem 0.9rem',
            border: '1px solid rgba(56,161,105,0.15)', marginBottom: '0.85rem',
            fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--green-accent)', marginBottom: 4 }}>📌 Attaching to paragraph:</div>
            <em>"{snippet}"</em>
          </div>

          {/* Evidence summary */}
          <div style={{
            background: '#fff', borderRadius: 10, padding: '0.75rem',
            border: '1px solid var(--border)', marginBottom: '0.85rem'
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 6 }}>📎 Your evidence:</div>
            {stagedFile && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {stagedFile.type.startsWith('image/') ? <Image size={16} style={{ color: 'var(--green-accent)' }} /> : <Paperclip size={16} style={{ color: 'var(--text-muted)' }} />}
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{stagedFile.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{(stagedFile.size / 1024).toFixed(1)} KB</div>
                </div>
              </div>
            )}
            {stagedPreview && (
              <img src={stagedPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 100, borderRadius: 8, objectFit: 'contain', marginTop: 8 }} />
            )}
            {textInput.trim() && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <Type size={14} style={{ color: 'var(--green-accent)', verticalAlign: 'middle', marginRight: 6 }} />
                {textInput.length > 200 ? textInput.slice(0, 200) + '…' : textInput}
              </div>
            )}
            {stagedAudio && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Volume2 size={16} style={{ color: 'var(--green-accent)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Audio recording</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({(stagedAudio.size / 1024).toFixed(1)} KB)</span>
              </div>
            )}
            {location && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                📍 Location/Context: {location}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setConfirmStep(false)}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              ← Go Back
            </button>
            <button
              onClick={handleConfirmSubmit}
              disabled={uploading}
              style={{
                flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '0.6rem 1.2rem', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontWeight: 700, fontSize: '0.92rem', fontFamily: 'inherit',
                background: uploading
                  ? 'var(--border)'
                  : 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-accent) 100%)',
                color: '#fff',
                boxShadow: uploading ? 'none' : '0 4px 16px rgba(56,161,105,0.3)',
                transition: 'all 0.25s ease',
                transform: uploading ? 'none' : 'translateY(0)',
              }}
              onMouseEnter={e => { if (!uploading) e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}
            >
              {uploading ? (
                <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Submitting…</>
              ) : (
                <><ShieldCheck size={16} /> Confirm & Attach Evidence</>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: 'rgba(56,161,105,0.04)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem', marginTop: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: 4, background: 'rgba(0,0,0,0.05)', borderRadius: 8, padding: 3 }}>
          <button style={tabStyle(mode === 'file')} onClick={() => setMode('file')}><Upload size={12}/> File (Image, Video)</button>
          <button style={tabStyle(mode === 'text')} onClick={() => setMode('text')}><Type size={12}/> Text Note</button>
          <button style={tabStyle(mode === 'voice')} onClick={() => setMode('voice')}><Mic size={12}/> Voice Audio</button>
        </div>
        <button onClick={() => setShowForm(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
          <X size={16} />
        </button>
      </div>

      <input
        type="text"
        placeholder="Where/When was this? (e.g. Living room, After incident)..."
        value={location}
        onChange={e => setLocation(e.target.value)}
        className="form-input"
        style={{ height: '34px', fontSize: '0.8rem', padding: '0 0.75rem', width: '100%', marginBottom: '0.75rem' }}
      />

      {mode === 'file' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn btn-secondary btn-sm" style={{ justifyContent: 'center' }}>
            <Upload size={14} />
            {stagedFile ? 'Change File' : 'Choose File'}
          </button>
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} accept="*/*" />

          {stagedFile && (
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {stagedFile.type.startsWith('image/') ? <Image size={16} style={{ color: 'var(--green-accent)' }} /> : stagedFile.type.includes('pdf') ? <FileText size={16} style={{ color: '#e53e3e' }} /> : <Paperclip size={16} style={{ color: 'var(--text-muted)' }} />}
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{stagedFile.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{(stagedFile.size / 1024).toFixed(1)} KB</div>
                  </div>
                </div>
                <button onClick={clearStagedFile} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}><X size={16} /></button>
              </div>
              {stagedPreview && (
                <img src={stagedPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 150, borderRadius: 8, objectFit: 'contain', border: '1px solid var(--border)' }} />
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'text' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <textarea
            placeholder="Type your contextual evidence here..."
            className="form-textarea"
            rows={3}
            value={textInput}
            onChange={e => { setTextInput(e.target.value); setConfirmStep(false) }}
            style={{ fontSize: '0.85rem' }}
          />
        </div>
      )}

      {mode === 'voice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!recordingVoice && !stagedAudio && (
            <button onClick={startAudioRecord} disabled={uploading} className="btn btn-primary btn-sm" style={{ justifyContent: 'center', background: '#e53e3e', border: 'none' }}>
              <Mic size={14} /> Start Voice Recording
            </button>
          )}
          {recordingVoice && (
            <button onClick={stopAudioRecord} className="btn btn-primary btn-sm" style={{ justifyContent: 'center', background: 'var(--text-primary)' }}>
              <div style={{ width: 8, height: 8, background: '#fff', borderRadius: '50%', marginRight: 6, animation: 'pulse 1s infinite' }} />
              Stop Recording
            </button>
          )}
          {stagedAudio && !recordingVoice && (
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Volume2 size={16} style={{ color: 'var(--green-accent)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Audio recorded</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({(stagedAudio.size / 1024).toFixed(1)} KB)</span>
                <button onClick={() => { setStagedAudio(null); setConfirmStep(false) }} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}><X size={14} /></button>
              </div>
              <audio controls src={URL.createObjectURL(stagedAudio)} style={{ width: '100%', height: 36 }} />
            </div>
          )}
        </div>
      )}

      {/* ──── SUBMIT BUTTON: Proceed to Confirm ──── */}
      {hasStaged && !confirmStep && (
        <button
          onClick={goToConfirm}
          style={{
            width: '100%', marginTop: '0.85rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '0.65rem 1.2rem', borderRadius: 10, border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: '0.9rem', fontFamily: 'inherit',
            background: 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-accent) 100%)',
            color: '#fff',
            boxShadow: '0 4px 16px rgba(56,161,105,0.25)',
            transition: 'all 0.25s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <ArrowDown size={15} /> Submit Evidence to This Paragraph
        </button>
      )}
    </div>
  )
}

export default function Report({ isPublicView = false }) {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [showVoiceOptions, setShowVoiceOptions] = useState(false)

  // Parse full narrative into paragraphs for search
  // Smart splitting: first try double-newlines, if that gives too few big paragraphs,
  // split by sentences and group every 2-3 sentences into one paragraph
  const narrativeParagraphs = (() => {
    const text = session?.raw_narrative || ''
    if (!text) return []

    // First try natural paragraph breaks
    const naturalParas = text.split(/\n\n+/).map(p => p.trim()).filter(p => p.length > 20)

    // If we got multiple small paragraphs already, use them
    if (naturalParas.length >= 3) return naturalParas

    // Otherwise the text is one big block — split into sentence-based chunks
    // Split on sentence-ending punctuation followed by space
    const sentences = text.match(/[^.!?]*[.!?]+[\s]*/g) || [text]
    const cleanSentences = sentences.map(s => s.trim()).filter(s => s.length > 10)

    if (cleanSentences.length <= 3) {
      // Very short story, return each sentence as its own paragraph
      return cleanSentences.length > 0 ? cleanSentences : naturalParas
    }

    // Group every 2-3 sentences into a paragraph for granular search
    const SENTENCES_PER_PARA = cleanSentences.length > 12 ? 3 : 2
    const paragraphs = []
    for (let i = 0; i < cleanSentences.length; i += SENTENCES_PER_PARA) {
      const chunk = cleanSentences.slice(i, i + SENTENCES_PER_PARA).join(' ')
      if (chunk.length > 15) paragraphs.push(chunk)
    }
    return paragraphs
  })()

  // Filter paragraphs that contain the search query
  const matchedParagraphs = searchQuery.trim().length > 1
    ? narrativeParagraphs.filter(p => p.toLowerCase().includes(searchQuery.toLowerCase()))
    : []

  useEffect(() => { loadReport() }, [id])

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [])

  async function loadReport() {
    try {
      const { data } = isPublicView ? await sessionApi.getPublicStory(id) : await sessionApi.get(id)
      setSession(data)
      if (data.structured_report) {
        setReport(typeof data.structured_report === 'string' ? JSON.parse(data.structured_report) : data.structured_report)
      }
    } catch {
      toast.error('Could not load report')
      navigate(isPublicView ? '/survivor-stories' : '/sessions')
    } finally {
      setLoading(false)
    }
  }

  async function handleExport() {
    setExporting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(sessionApi.exportPdfUrl(id), {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!response.ok) throw new Error('PDF generation failed')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `SafeVoice_Report_${id.slice(0, 8)}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('PDF downloaded successfully!')
    } catch (err) {
      console.error('PDF export error:', err)
      toast.error('Failed to generate PDF. Make sure the report is analyzed first.')
    } finally {
      setExporting(false)
    }
  }

  async function handleTogglePrivacy() {
    try {
      const newStatus = session.is_public ? 0 : 1
      await sessionApi.update(id, { is_public: newStatus })
      setSession({ ...session, is_public: newStatus })
      toast.success(newStatus ? 'Story is now Public' : 'Story is now Private')
    } catch {
      toast.error('Failed to change privacy setting')
    }
  }

  function toggleAudioOptions() {
    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      setShowVoiceOptions(!showVoiceOptions)
    }
  }

  function playAudio(gender) {
    if (!window.speechSynthesis) {
      toast.error('Text-to-speech not supported in this browser.')
      return
    }
    window.speechSynthesis.cancel()
    const narrativeText = `Session Title: ${session?.title || 'Unknown'}. Executive Summary: ${report?.summary || ''}.`
    const utterance = new SpeechSynthesisUtterance(narrativeText)
    const voices = window.speechSynthesis.getVoices()
    let selectedVoice = null
    if (gender === 'female') {
      selectedVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Samantha') || v.name.includes('Victoria')) || voices[0]
    } else {
      selectedVoice = voices.find(v => v.name.includes('Male') || v.name.includes('David') || v.name.includes('Alex') || v.name.includes('Daniel')) || voices[0]
    }
    if (selectedVoice) utterance.voice = selectedVoice
    utterance.onstart = () => { setIsPlaying(true); setShowVoiceOptions(false) }
    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)
    window.speechSynthesis.speak(utterance)
  }

  async function handleDeleteAttachment(attId) {
    if (!window.confirm('Remove this attachment?')) return
    try {
      await attachmentApi.delete(attId)
      toast.success('Evidence removed')
      loadReport()
    } catch {
      toast.error('Failed to remove evidence')
    }
  }

  // Highlight matched word in paragraph text
  function highlightText(text, query) {
    if (!query) return text
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i} className="search-highlight">{part}</mark>
        : part
    )
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading report…</span></div>
  if (!report) return (
    <div className="empty-state">
      <div className="empty-state-icon">🧠</div>
      <div className="empty-state-title">No report yet</div>
      <p className="empty-state-sub">{isPublicView ? 'This story has not been analyzed yet.' : 'Run AI analysis on this session to generate a structured report.'}</p>
      <Link to={isPublicView ? '/survivor-stories' : `/sessions/${id}`} className="btn btn-primary">
        {isPublicView ? 'Back to Stories' : 'Go to Session'}
      </Link>
    </div>
  )

  return (
    <div className="animate-in" style={{ maxWidth: 820, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate(isPublicView ? '/survivor-stories' : `/sessions/${id}`)} className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          {!isPublicView && (
            <button className="btn btn-secondary btn-sm" onClick={handleTogglePrivacy}>
              {session?.is_public ? <><EyeOff size={14} style={{ marginRight: 6 }} /> Make Private</> : <><Eye size={14} style={{ marginRight: 6 }} /> Make Public</>}
            </button>
          )}
          {!isPublicView && (
            <Link to={`/sessions/${id}`} className="btn btn-secondary btn-sm">
              <Edit3 size={14} /> Edit Narrative
            </Link>
          )}
          <button className="btn btn-primary btn-sm" onClick={handleExport} disabled={exporting}>
            <Download size={14} /> {exporting ? 'Generating PDF…' : 'Export PDF'}
          </button>
        </div>
      </div>

      {/* Header */}
      <div
        className="glass animate-in"
        style={{
          marginBottom: '1.5rem',
          borderRadius: 20,
          padding: '2rem 2rem',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid var(--border-bright)',
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(240,250,244,0.95) 100%)'
        }}
      >
        <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(56,161,105,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 0 8px rgba(56,161,105,0.2))' }}>📋</div>
          <div style={{ flex: 1 }}>
            <h1 className="text-gradient" style={{ fontSize: '2.2rem', marginBottom: '0.25rem' }}>
              {(() => {
                const name = (session?.user_name && session.user_name !== 'Anonymous') 
                  ? session.user_name 
                  : (session?.user_identifier && !session.user_identifier.startsWith('anonymous_') 
                      ? session.user_identifier 
                      : user?.name || 'Anonymous');
                return name === 'Anonymous' ? 'Anonymous Story' : `${name}'s Story`;
              })()}
            </h1>
            {session?.title && session.title !== 'Untitled Session' && !session.title.startsWith('Session —') && (
              <div style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontWeight: 500 }}>
                Topic: {session.title}
              </div>
            )}
            <div className="report-meta" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-green">✓ AI Analyzed</span>
              <span className="badge badge-gray">
                {session?.created_at ? new Date(session.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown date'}
              </span>
              <span className="badge badge-gray">ID: {id?.slice(0, 8)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Victim Credentials */}
      {!isPublicView && (session?.victim_name || session?.victim_phone || session?.victim_email) && (
        <div className="card report-section animate-in delay-1" style={{ marginBottom: '1.25rem', background: 'rgba(56,161,105,0.04)', borderLeft: '4px solid var(--green-accent)' }}>
          <div className="report-section-title" style={{ color: 'var(--green-accent)' }}>👤 Victim Information</div>
          <div className="detail-grid">
            {session.victim_name && (
              <div className="detail-item">
                <div className="detail-label">Full Name</div>
                <div className="detail-value">{session.victim_name}</div>
              </div>
            )}
            {session.victim_age && (
              <div className="detail-item">
                <div className="detail-label">Age / Gender</div>
                <div className="detail-value">{session.victim_age} {session.victim_gender ? `· ${session.victim_gender}` : ''}</div>
              </div>
            )}
            {session.victim_phone && (
              <div className="detail-item">
                <div className="detail-label">Phone Number</div>
                <div className="detail-value">{session.victim_phone}</div>
              </div>
            )}
            {session.victim_email && (
              <div className="detail-item">
                <div className="detail-label">Email Address</div>
                <div className="detail-value">{session.victim_email}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Render Attached Witnesses */}
      {!isPublicView && session?.attachments?.filter(a => a.tag === 'witness').length > 0 && (
        <div className="card report-section animate-in delay-1" style={{ marginBottom: '1.25rem', background: '#fff', borderLeft: '4px solid var(--green-primary)' }}>
          <div className="report-section-title" style={{ color: 'var(--green-primary)', display: 'flex', gap: 8, alignItems: 'center' }}>
            <User size={16} /> Witness Information
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {session.attachments.filter(a => a.tag === 'witness').map(w => (
              <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '1rem', background: 'rgba(56,161,105,0.04)', borderRadius: 8, border: '1px solid rgba(56,161,105,0.1)' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {w.original_name.replace('Witness_', '').replace('.txt', '')}
                    {w.collection_location && w.collection_location !== 'Witness Details' && w.collection_location !== 'null' && (
                      <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}> ({w.collection_location})</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Added to report on {new Date(w.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a href={`http://localhost:3001/uploads/${w.filename}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>
                    View Details
                  </a>
                  <button onClick={() => handleDeleteAttachment(w.id)} className="btn btn-danger btn-sm" style={{ padding: '0.3rem 0.6rem' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Witness Form Box */}
      {!isPublicView && <AddWitness sessionId={id} onAdded={loadReport} />}


      {/* Summary — paragraphs only, no bullets */}
      <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
        <div className="report-section-title"><Info size={14} /> Executive Summary</div>
        <div style={{ lineHeight: 1.85 }}>
          {(() => {
            const paras = (report.summary || '').split(/\n+/).map(p => p.trim()).filter(Boolean)
            if (paras.length === 0) return <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No summary available.</p>
            return paras.map((para, i) => (
              <p key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: i < paras.length - 1 ? '1rem' : 0 }}>
                {para}
              </p>
            ))
          })()}
        </div>

        {/* Audio Player Controls */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              className={`btn ${isPlaying ? 'btn-danger' : 'btn-primary'} btn-sm`}
              onClick={toggleAudioOptions}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {isPlaying ? <><Square size={14} /> Stop Reading</> : <><Volume2 size={14} /> Read Report Aloud</>}
            </button>
            {isPlaying && <span style={{ fontSize: '0.85rem', color: 'var(--green-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green-primary)', animation: 'pulse 1.5s infinite', display: 'inline-block' }} /> Playing audio...
            </span>}
          </div>
          {showVoiceOptions && !isPlaying && (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', alignSelf: 'center', marginRight: '0.5rem' }}>Select Voice:</span>
              <button className="btn btn-secondary btn-sm" onClick={() => playAudio('female')}>Female Voice</button>
              <button className="btn btn-secondary btn-sm" onClick={() => playAudio('male')}>Male Voice</button>
            </div>
          )}
        </div>
      </div>

      {/* Narrative Search — searches paragraphs */}
      <div className="card" style={{
        marginBottom: '2rem',
        border: '2px solid var(--green-accent)',
        background: 'rgba(56,161,105,0.03)',
        boxShadow: '0 4px 20px rgba(56,161,105,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: searchQuery.trim().length > 1 ? '1.25rem' : 0 }}>
          <Search size={22} style={{ color: 'var(--green-accent)', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--green-primary)', marginBottom: '0.2rem', fontWeight: 700 }}>Narrative Search</div>
            <input
              type="text"
              placeholder="Search a word or phrase from your story..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                outline: 'none',
                fontSize: '1rem',
                fontWeight: 500,
                fontFamily: 'inherit'
              }}
            />
          </div>
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          )}
        </div>

        {/* Search Results — paragraphs with Add Evidence */}
        {searchQuery.trim().length > 1 && (
          <div>
            {matchedParagraphs.length === 0 ? (
              <div style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.9rem' }}>
                No paragraphs match "{searchQuery}"
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 600 }}>
                  {matchedParagraphs.length} paragraph{matchedParagraphs.length !== 1 ? 's' : ''} found
                </div>
                {matchedParagraphs.map((para, i) => {
                  const pIndex = narrativeParagraphs.indexOf(para);
                  const pDocs = (session?.attachments || []).filter(a => a.event_id === `para_${pIndex}`);
                  
                  return (
                    <div key={i} className="search-result-paragraph">
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <div style={{
                          width: 24, height: 24, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                          background: pDocs.length > 0 ? 'var(--green-accent)' : 'rgba(0,0,0,0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.65rem', fontWeight: 700, color: pDocs.length > 0 ? '#fff' : 'var(--text-muted)'
                        }}>
                          {pDocs.length > 0 ? <CheckCircle size={13} /> : (pIndex + 1)}
                        </div>
                        <p style={{ flex: 1, margin: 0 }}>{highlightText(para, searchQuery)}</p>
                      </div>
                      
                      {pDocs.length > 0 && (
                        <div style={{ marginTop: '0.75rem', marginLeft: 32, padding: '0.75rem', background: 'rgba(255,255,255,0.7)', borderRadius: 12, border: '1px solid rgba(56,161,105,0.25)', borderLeft: '3px solid var(--green-accent)' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--green-accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <ShieldCheck size={12} /> {pDocs.length} Evidence Attached
                          </span>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 6 }}>
                            {pDocs.map(att => (
                              <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(56,161,105,0.08)', border: '1px solid rgba(56,161,105,0.2)', padding: '0.35rem 0.65rem', borderRadius: 8, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                <a href={`http://localhost:3001/uploads/${att.filename}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
                                  {att.mime_type?.includes('pdf') || att.mime_type?.includes('text') ? <FileText size={12}/> : att.mime_type?.startsWith('audio/') ? <Volume2 size={12}/> : att.mime_type?.startsWith('image/') ? <Image size={12}/> : <Paperclip size={12}/>}
                                  {att.original_name}
                                </a>
                                <button onClick={() => !isPublicView && handleDeleteAttachment(att.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 0, marginLeft: 4, display: isPublicView ? 'none' : 'flex' }}><X size={12}/></button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {!isPublicView && (
                        <div style={{ marginLeft: 32 }}>
                          <SearchEvidenceUploader
                            sessionId={id}
                            paragraphIndex={pIndex}
                            paragraphSnippet={para}
                            onUploadSuccess={loadReport}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Incident Narrative — paragraphs */}
      {report.timeline && report.timeline.length > 0 && (
        <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
          <div className="report-section-title">
            <span>📋 Detailed Incident Narrative</span>
          </div>

          <div style={{ lineHeight: 1.9 }}>
            {(() => {
              // Group events by date for paragraph grouping
              const groups = []
              let currentDate = null
              report.timeline.forEach(evt => {
                if (evt.date !== currentDate) {
                  groups.push({ date: evt.date, events: [evt] })
                  currentDate = evt.date
                } else {
                  groups[groups.length - 1].events.push(evt)
                }
              })

              return groups.map((group, gi) => (
                <div key={gi} style={{ marginBottom: gi < groups.length - 1 ? '1.5rem' : 0 }}>
                  {/* Date header */}
                  {group.date && (
                    <div style={{
                      fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                      letterSpacing: '0.08em', color: 'var(--green-primary)',
                      marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: 6
                    }}>
                      🗓️ {group.date}
                    </div>
                  )}

                  {/* Events separated into standard paragraphs (chunked) */}
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.95, textAlign: 'justify' }}>
                    {(() => {
                      const paragraphs = [];
                      let currentParagraphItems = [];
                      
                      group.events.forEach((evt, ei) => {
                        let sentence = '';
                        if (evt.time) {
                          sentence += `Around ${evt.time}, `;
                        }
                        if (evt.title && !evt.description?.toLowerCase().includes(evt.title.toLowerCase())) {
                          sentence += `${evt.title} took place. `;
                        }
                        sentence += (evt.description || '');
                        if (evt.location) {
                          sentence += ` (📍 ${evt.location})`;
                        }
                        if (!sentence.endsWith('.') && !sentence.endsWith('!') && !sentence.endsWith(')')) {
                          sentence += '.';
                        }
                        
                        sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
                        currentParagraphItems.push(sentence);
                        
                        // Break into a new paragraph after 3 events to create standard-sized blocks
                        if (currentParagraphItems.length >= 3 || ei === group.events.length - 1) {
                          paragraphs.push(currentParagraphItems.join(' '));
                          currentParagraphItems = [];
                        }
                      });

                      return paragraphs.map((paraText, pi) => {
                        // Try to find this paragraph in narrativeParagraphs to get consistent indexing
                        // This ensures evidence added via Narrative Search shows here too
                        let matchedNarrativeIdx = -1;
                        for (let ni = 0; ni < narrativeParagraphs.length; ni++) {
                          // check if narrative paragraph text is similar (fuzzy includes)
                          const nWords = narrativeParagraphs[ni].split(/\s+/).slice(0, 8).join(' ').toLowerCase();
                          const pWords = paraText.split(/\s+/).slice(0, 8).join(' ').toLowerCase();
                          if (nWords && pWords && (narrativeParagraphs[ni].toLowerCase().includes(pWords) || paraText.toLowerCase().includes(nWords))) {
                            matchedNarrativeIdx = ni;
                            break;
                          }
                        }
                        // Collect evidence from both indexing schemes
                        const paraEvidence = (session?.attachments || []).filter(a => {
                          if (matchedNarrativeIdx >= 0 && a.event_id === `para_${matchedNarrativeIdx}`) return true;
                          return false;
                        });
                        
                        return (
                          <div key={pi} style={{ marginBottom: '1.25rem' }}>
                            <p style={{ marginBottom: paraEvidence.length > 0 ? '0.5rem' : 0 }}>
                              {paraText}
                            </p>
                            {/* Evidence attached to this paragraph */}
                            {paraEvidence.length > 0 && (
                              <div style={{ 
                                margin: '0.5rem 0 0.25rem', padding: '0.85rem', 
                                background: 'linear-gradient(135deg, rgba(56,161,105,0.06) 0%, rgba(56,161,105,0.02) 100%)', 
                                borderRadius: 14, 
                                border: '1px solid rgba(56,161,105,0.2)',
                                borderLeft: '3px solid var(--green-accent)',
                                animation: 'fadeIn 0.4s ease'
                              }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--green-accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <ShieldCheck size={13} /> Confirmed Evidence ({paraEvidence.length})
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                  {paraEvidence.map(att => (
                                    <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.85)', borderRadius: 10, padding: '0.5rem 0.7rem', border: '1px solid var(--border)', transition: 'box-shadow 0.2s' }}
                                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(56,161,105,0.12)'}
                                      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                                    >
                                      {att.mime_type?.startsWith('image/') ? (
                                        <a href={`http://localhost:3001/uploads/${att.filename}`} target="_blank" rel="noreferrer">
                                          <img src={`http://localhost:3001/uploads/${att.filename}`} alt={att.original_name} style={{ width: 48, height: 48, borderRadius: 6, objectFit: 'cover', border: '1px solid var(--border)' }} />
                                        </a>
                                      ) : att.mime_type?.startsWith('audio/') ? (
                                        <Volume2 size={16} style={{ color: 'var(--green-accent)' }} />
                                      ) : att.mime_type?.includes('pdf') ? (
                                        <FileText size={16} style={{ color: '#e53e3e' }} />
                                      ) : (
                                        <Paperclip size={16} style={{ color: 'var(--text-muted)' }} />
                                      )}
                                      <a href={`http://localhost:3001/uploads/${att.filename}`} target="_blank" rel="noreferrer" style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}>
                                        {att.original_name}
                                      </a>
                                      {att.collection_location && att.collection_location !== 'null' && (
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.04)', padding: '2px 8px', borderRadius: 12 }}>📍 {att.collection_location}</span>
                                      )}
                                      {!isPublicView && (
                                        <button onClick={() => handleDeleteAttachment(att.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 2 }}>
                                          <Trash2 size={13} />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              ))
            })()}
          </div>
        </div>
      )}


      {/* Key Details */}
      {report.keyDetails && (
        <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
          <div className="report-section-title">🔍 Key Details</div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Timeframe</div>
              <div className="detail-value">{report.keyDetails.timeframe || 'Unknown'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Reported Date</div>
              <div className="detail-value">{report.keyDetails.reportedDate || new Date().toLocaleDateString()}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">People Involved</div>
              <div className="detail-value">{(report.keyDetails.people || []).join(', ') || 'None identified'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Locations</div>
              <div className="detail-value">{(report.keyDetails.places || []).join(', ') || 'None identified'}</div>
            </div>
          </div>
        </div>
      )}

      {/* Emotions */}
      {report.emotions && report.emotions.length > 0 && (
        <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
          <div className="report-section-title">💙 Emotional Profile</div>
          <div>
            {report.emotions.map((e, i) => (
              <span key={i} className={`emotion-tag ${e.intensity}`}>
                {e.label} <span style={{ opacity: 0.6, fontSize: '0.7rem' }}>{e.intensity}</span>
              </span>
            ))}
          </div>
          {report.emotions.some(e => e.context) && (
            <div style={{ marginTop: '0.75rem' }}>
              {report.emotions.filter(e => e.context).map((e, i) => (
                <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                  <b style={{ color: 'var(--text-secondary)' }}>{e.label}:</b> {e.context}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Evidence Needs */}
        {report.evidenceNeeds && report.evidenceNeeds.length > 0 && (
          <div className="card report-section">
            <div className="report-section-title" style={{ color: 'var(--green-primary)' }}>📎 SUGGESTED EVIDENCE</div>
            {report.evidenceNeeds.map((e, i) => (
              <div key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', display: 'flex', gap: 8 }}>
                <CheckCircle size={14} style={{ color: 'var(--green-accent)', flexShrink: 0, marginTop: 2 }} />
                <span style={{ lineHeight: 1.5 }}>{e}</span>
              </div>
            ))}
          </div>
        )}

        {/* Inconsistencies */}
        {report.inconsistencies && report.inconsistencies.length > 0 && (
          <div className="card report-section">
            <div className="report-section-title" style={{ color: '#b7791f' }}>⚠️ NOTES & GAPS</div>
            {report.inconsistencies.map((n, i) => (
              <div key={i} style={{ fontSize: '0.85rem', color: '#b7791f', marginBottom: '0.6rem', display: 'flex', gap: 8 }}>
                <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ lineHeight: 1.5 }}>{n}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Legal Action Advise / Assessment */}
      {(() => {
        const displayLegalAssessment = report.legalAssessment && report.legalAssessment.length > 0 
          ? report.legalAssessment 
          : [
              { law: 'IPC Section 354 / BNS Section 74', crime: 'Assault or criminal force', punishment: 'Imprisonment from 1 to 5 years and fine.' },
              { law: 'IPC Section 503 / BNS Section 351', crime: 'Criminal Intimidation (General)', punishment: 'Imprisonment up to 2 years, or fine.' }
            ];
            
        return (
          <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
            <div className="report-section-title" style={{ color: '#2b6cb0' }}>
              ⚖️ APPLICABLE LEGAL CODES & PUNISHMENTS
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
              Based on the AI analysis of your narrative, the following offenses and maximum penalties may apply. Click to view detailed legal context.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              {displayLegalAssessment.map((law, i) => (
                <div key={i} style={{ padding: '1rem', background: 'rgba(43, 108, 176, 0.04)', borderRadius: '8px', border: '1px solid rgba(43, 108, 176, 0.15)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#2b6cb0', marginBottom: '0.4rem' }}>{law.law}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', lineHeight: 1.4 }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Offense: </span>{law.crime}
                  </div>
                  <div style={{ color: '#c53030', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ opacity: 0.8 }}>Maximum Penalty:</span> <span>{law.punishment}</span>
                  </div>
                  <button
                    onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(law.law + ' India punishment details context case law')}`, '_blank')}
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(43, 108, 176, 0.2)', color: '#2b6cb0', padding: '0.4rem' }}
                  >
                    <ExternalLink size={12} style={{ marginRight: 4 }} /> Get Full Legal Info
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Analyst Notes */}
      {report.notes && (
        <div className="card" style={{ marginBottom: '1.25rem', borderColor: 'rgba(56,161,105,0.2)' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Analyst Notes</div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{report.notes}</p>
        </div>
      )}

      {/* Anonymized Narrative */}
      {report.anonymizedNarrative && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="report-section-title">🔒 Anonymized Version</div>
          <div className="narrative-box">{report.anonymizedNarrative}</div>
        </div>
      )}

      {/* All Session Evidence (Excluding witnesses and inline paragraph docs) */}
      {session?.attachments && session.attachments.filter(a => a.tag !== 'witness' && !a.event_id?.startsWith('para_')).length > 0 && (
        <div className="card report-section" style={{ marginBottom: '1.25rem' }}>
          <div className="report-section-title">📎 General Story Evidence ({session.attachments.filter(a => a.tag !== 'witness' && !a.event_id?.startsWith('para_')).length})</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            {session.attachments.filter(a => a.tag !== 'witness' && !a.event_id?.startsWith('para_')).map(att => (
              <div key={att.id} className="evidence-thumb" style={{ position: 'relative' }}>
                <a href={`http://localhost:3001/uploads/${att.filename}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                  {att.mime_type?.startsWith('image/') ? (
                    <img src={`http://localhost:3001/uploads/${att.filename}`} alt={att.original_name} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '2rem' }}>
                      {att.mime_type?.includes('pdf') ? '📄' : att.mime_type?.startsWith('audio/') ? '🎵' : att.mime_type?.startsWith('video/') ? '🎬' : '📎'}
                    </div>
                  )}
                </a>
                {!isPublicView && (
                  <button
                    onClick={() => handleDeleteAttachment(att.id)}
                    className="btn-delete-thumb"
                    title="Delete evidence"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
                <a href={`http://localhost:3001/uploads/${att.filename}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'center' }}>
                    {att.original_name}
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '0.2rem' }}>
                    <span className="badge badge-amber" style={{ fontSize: '0.6rem' }}>{att.tag}</span>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Missing Details */}
      {!isPublicView && <AddMissingDetails sessionId={id} currentNarrative={session?.raw_narrative} onReanalyzed={loadReport} />}

      <LawyerFinder />

      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        This report was generated by SafeVoice on {new Date().toLocaleString()}. Session ID: {id}
      </div>
    </div>
  )
}

function LawyerFinder() {
  const [city, setCity] = useState('')

  function searchLawyers() {
    if (!city.trim()) return
    const query = encodeURIComponent(`lawyers advocates near ${city.trim()} India`)
    window.open(`https://www.google.com/maps/search/${query}`, '_blank')
  }

  return (
    <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid #d69e2e' }}>
      <div className="report-section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d69e2e', marginBottom: '1rem' }}>
        🧑‍⚖️ Find Legal Help Near You
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.7 }}>
        You don't have to face this alone. Search for qualified advocates near your city to help you file your case.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <input
          className="form-input"
          style={{ flex: 1 }}
          placeholder="Enter your city (e.g. Chandigarh, Delhi, Mumbai)"
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && searchLawyers()}
        />
        <button
          className="btn btn-primary"
          onClick={searchLawyers}
          disabled={!city.trim()}
          style={{ whiteSpace: 'nowrap' }}
        >
          🔍 Search Lawyers
        </button>
      </div>

      {/* National Helplines */}
      <div style={{ background: 'rgba(214, 158, 46, 0.06)', borderRadius: 10, padding: '1rem', border: '1px solid rgba(214, 158, 46, 0.2)' }}>
        <div style={{ fontWeight: 700, color: '#b7791f', fontSize: '0.85rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          📞 National Legal Helplines
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {[
            { name: 'NALSA (National Legal Services Authority)', number: '15100' },
            { name: "Women's Helpline (National)", number: '181' },
            { name: 'Police Emergency', number: '100' },
            { name: 'Crime Stoppers', number: '1090' },
            { name: 'iCall (Mental Health)', number: '9152987821' },
            { name: 'Childline India', number: '1098' },
          ].map((h, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', padding: '0.4rem 0.6rem', background: 'rgba(255,255,255,0.7)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{h.name}</span>
              <a href={`tel:${h.number}`} style={{ fontWeight: 700, color: '#b7791f', textDecoration: 'none', marginLeft: '1rem' }}>{h.number}</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
