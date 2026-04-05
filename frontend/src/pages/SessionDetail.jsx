import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useDropzone } from 'react-dropzone'
import {
  ArrowLeft, Save, Brain, FileText, Mic, MicOff,
  Paperclip, Trash2, ExternalLink, Globe, MapPin, ChevronLeft, ChevronRight
} from 'lucide-react'
import { sessionApi, attachmentApi } from '../api'
import { INDIA_LANGUAGES } from '../constants/languages'

function LanguageScrollBar({ selected, onSelect }) {
  const scrollRef = useRef(null)
  function scroll(dir) {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir * 200, behavior: 'smooth' })
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%', marginBottom: '0.5rem' }}>
      <button onClick={() => scroll(-1)} style={{ flexShrink: 0, background: 'transparent', border: '1px solid var(--border)', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}><ChevronLeft size={14} /></button>
      <div ref={scrollRef} style={{ display: 'flex', gap: 5, overflowX: 'auto', scrollbarWidth: 'none', flex: 1, padding: '3px 2px' }}>
        {INDIA_LANGUAGES.map(lang => (
          <button key={lang.code} onClick={() => onSelect(lang)} title={lang.native} style={{ flexShrink: 0, padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, border: '1px solid', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap', borderColor: selected.code === lang.code ? 'var(--primary)' : 'var(--border)', background: selected.code === lang.code ? 'var(--primary)' : 'transparent', color: selected.code === lang.code ? '#fff' : 'var(--text-muted)' }}>
            {lang.label} <span style={{ opacity: 0.6, fontSize: '0.65rem', marginLeft: 2 }}>{lang.native}</span>
          </button>
        ))}
      </div>
      <button onClick={() => scroll(1)} style={{ flexShrink: 0, background: 'transparent', border: '1px solid var(--border)', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}><ChevronRight size={14} /></button>
    </div>
  )
}

function getFileIcon(mime) {
  if (!mime) return '📄'
  if (mime.startsWith('image/')) return '🖼️'
  if (mime.startsWith('audio/')) return '🎵'
  if (mime.startsWith('video/')) return '🎬'
  if (mime.includes('pdf')) return '📑'
  return '📄'
}
function formatBytes(b) {
  if (!b) return ''
  if (b < 1024) return b + ' B'
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'
  return (b / 1048576).toFixed(1) + ' MB'
}

export default function SessionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [session, setSession] = useState(null)
  const [attachments, setAttachments] = useState([])
  const [title, setTitle] = useState('')
  const [narrative, setNarrative] = useState('')
  const [listening, setListening] = useState(false)
  const [saving, setSaving] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [tag, setTag] = useState('evidence')
  const [collectionLocation, setCollectionLocation] = useState('')
  const [lang, setLang] = useState(INDIA_LANGUAGES.find(l => l.code === 'en-IN') || INDIA_LANGUAGES[3])
  const [loading, setLoading] = useState(true)
  const recognitionRef = useRef(null)

  useEffect(() => {
    loadSession()
    return () => recognitionRef.current?.stop()
  }, [id])

  async function loadSession() {
    try {
      const { data } = await sessionApi.get(id)
      setSession(data)
      setTitle(data.title || '')
      setNarrative(data.raw_narrative || '')
      setAttachments(data.attachments || [])
    } catch {
      toast.error('Session not found')
      navigate('/sessions')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      await sessionApi.update(id, { title, raw_narrative: narrative })
      toast.success('Changes saved')
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleAnalyze() {
    if (!narrative.trim() || narrative.trim().split(/\s+/).length < 10) {
      toast.warning('Please write at least a few sentences before analyzing.')
      return
    }
    setAnalyzing(true)
    await sessionApi.update(id, { title, raw_narrative: narrative })
    try {
      await sessionApi.analyze(id)
      toast.success('Analysis complete! View your structured report.')
      navigate(`/sessions/${id}/report`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Analysis failed'
      toast.error(msg)
    } finally {
      setAnalyzing(false)
    }
  }

  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { toast.warning('Try Chrome for voice input support'); return }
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
    let final = narrative
    recognition.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) final += (final ? ' ' : '') + t
        else interim = t
      }
      setNarrative(final + (interim ? ' ' + interim : ''))
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    recognition.start()
    setListening(true)
    toast.info(`Listening in ${lang.label} (${lang.native})…`, { autoClose: 1500 })
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: async (files) => {
      if (!files.length) return
      setUploading(true)
      for (const file of files) {
        try {
          const { data } = await attachmentApi.upload(id, file, tag, null, collectionLocation)
          setAttachments(prev => [...prev, { ...data, collection_location: collectionLocation }])
          toast.success(`Attached: ${file.name}`)
        } catch (err) {
          toast.error(`Failed to attach ${file.name}: ${err.response?.data?.error || err.message}`)
        }
      }
      setUploading(false)
    },
    multiple: true,
  })

  async function handleDeleteAttachment(attId) {
    if (!window.confirm('Remove this attachment?')) return
    try {
      await attachmentApi.delete(attId)
      setAttachments(prev => prev.filter(a => a.id !== attId))
      toast.success('Attachment removed')
    } catch {
      toast.error('Failed to remove attachment')
    }
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading…</span></div>

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <button onClick={() => navigate('/sessions')} className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> All Stories
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          {session?.structured_report && (
            <Link to={`/sessions/${id}/report`} className="btn btn-secondary btn-sm">
              <FileText size={14} /> View Report
            </Link>
          )}
          {confirmDelete ? (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 600 }}>Delete?</span>
              <button 
                onClick={async () => {
                  try {
                    await sessionApi.delete(id)
                    toast.success('Session deleted')
                    navigate('/sessions')
                  } catch {
                    toast.error('Failed to delete session')
                  }
                }} 
                className="btn btn-danger btn-sm"
              >
                Yes
              </button>
              <button onClick={() => setConfirmDelete(false)} className="btn btn-ghost btn-sm">No</button>
            </div>
          ) : (
            <button onClick={() => setConfirmDelete(true)} className="btn btn-danger btn-sm">
              <Trash2 size={14} /> Delete Story
            </button>
          )}
        </div>
      </div>

      {analyzing && (
        <div style={{ background: 'rgba(45,106,79,0.1)', border: '1px solid rgba(82,183,136,0.3)', borderRadius: 10, padding: '1rem', marginBottom: '1rem', display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="spinner" style={{ width: 24, height: 24 }} />
          <div>
            <div style={{ fontWeight: 500, color: 'var(--green-accent)' }}>AI is analyzing your narrative…</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Extracting events, timeline, and emotions. This may take 15–30 seconds.</div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="form-group mb-3">
          <label className="form-label">Story Title</label>
          <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Give this story a descriptive title" />
        </div>

        <div className="form-group">
          <label className="form-label">Your Narrative</label>
          {/* Language Scroll Selector */}
          <LanguageScrollBar selected={lang} onSelect={(opt) => { if (listening) { recognitionRef.current?.stop(); setListening(false) } setLang(opt); toast.info(`Voice: ${opt.label} — ${opt.native}`, { autoClose: 1200 }) }} />
          <div className="voice-bar">
            <button className={`mic-btn ${listening ? 'listening' : ''}`} onClick={toggleVoice}>
              {listening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <span className={`voice-status ${listening ? 'active' : ''}`}>
              {listening ? `🔴 Recording in ${lang.label} (${lang.native})…` : `🎙️ ${lang.label} · ${lang.native}`}
            </span>
          </div>
          <textarea
            className="form-textarea narrative-area"
            value={narrative}
            onChange={e => setNarrative(e.target.value)}
            rows={12}
            placeholder="Write or speak your narrative here… आप हिंदी में भी बोल सकते हैं।"
          />
          <div className="text-xs text-muted mt-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>{narrative.trim().split(/\s+/).filter(Boolean).length} words</div>
            <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
              <button onClick={handleSave} className="btn btn-secondary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving…' : 'Save Draft'}
              </button>
              <button onClick={handleAnalyze} className="btn btn-primary" disabled={analyzing}>
                <Brain size={16} /> {analyzing ? 'Analyzing…' : 'Analyze with AI'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attachments */}
      <div className="card">
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Paperclip size={16} style={{ color: 'var(--green-accent)' }} /> Evidence Attachments
          </div>
          <select className="form-select" style={{ width: 'auto', padding: '0.3rem 0.5rem', fontSize: '0.8rem' }} value={tag} onChange={e => setTag(e.target.value)}>
            <option value="evidence">Evidence</option>
            <option value="photo">Photo</option>
            <option value="audio">Audio Recording</option>
            <option value="document">Document</option>
            <option value="message">Message / Screenshot</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Evidence Collection Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem' }}>
          <MapPin size={15} style={{ color: 'var(--green-accent)', flexShrink: 0 }} />
          <input
            className="form-input"
            style={{ flex: 1, fontSize: '0.87rem' }}
            placeholder="Where was this evidence collected? (e.g. crime scene, victim's home, hospital)"
            value={collectionLocation}
            onChange={e => setCollectionLocation(e.target.value)}
          />
        </div>

        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
          <input {...getInputProps()} />
          <div className="dropzone-icon">{uploading ? '⏳' : '📎'}</div>
          <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>
            {uploading ? 'Uploading…' : isDragActive ? 'Drop files here' : 'Drag & drop files, or click to select'}
          </div>
          <div className="text-xs text-muted">Images, audio, PDFs, documents — up to 50MB each</div>
        </div>

        {attachments.length > 0 && (
          <div className="attachments-list">
            {attachments.map(att => (
              <div key={att.id} className="attachment-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                <div style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8 }}>
                  <span className="attachment-icon">{getFileIcon(att.mime_type)}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="attachment-name">{att.original_name}</div>
                    <div className="attachment-meta">{att.tag} · {formatBytes(att.size)}</div>
                  </div>
                  <a
                    href={`http://localhost:3001/uploads/${att.filename}`}
                    target="_blank" rel="noreferrer"
                    className="btn btn-ghost btn-sm"
                    title="Open file"
                    onClick={e => e.stopPropagation()}
                  >
                    <ExternalLink size={13} />
                  </a>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteAttachment(att.id)} title="Remove">
                    <Trash2 size={13} style={{ color: 'var(--danger)' }} />
                  </button>
                </div>
                {att.collection_location && (
                  <div style={{ paddingLeft: '2.2rem', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={11} /> Collected from: <strong style={{ color: 'var(--text-secondary)', marginLeft: 3 }}>{att.collection_location}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
