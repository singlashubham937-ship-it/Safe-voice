import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { PlusCircle, Trash2, FileText, Edit3, Clock, Eye, EyeOff } from 'lucide-react'
import { sessionApi } from '../api'
import { useAuth } from '../context/AuthContext'

const STATUS_BADGE = {
  draft: 'badge-gray',
  analyzed: 'badge-green',
}

export default function Sessions() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { fetchSessions() }, [])

  async function fetchSessions() {
    try {
      const { data } = await sessionApi.list()
      setSessions(data)
    } catch {
      toast.error('Could not load sessions')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(e, id) {
    e.stopPropagation()
    setDeleting(id)
    try {
      await sessionApi.delete(id)
      setSessions(s => s.filter(x => x.id !== id))
      toast.success('Session deleted')
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  async function handleTogglePrivacy(e, id, currentStatus) {
    e.stopPropagation()
    try {
      const newStatus = currentStatus ? 0 : 1
      await sessionApi.update(id, { is_public: newStatus })
      setSessions(s => s.map(x => x.id === id ? { ...x, is_public: newStatus } : x))
      toast.success(newStatus ? 'Story is now Public' : 'Story is now Private')
    } catch {
      toast.error('Failed to change privacy')
    }
  }

  if (loading) return (
    <div className="loading-screen"><div className="spinner" /><span>Loading stories…</span></div>
  )

  return (
    <div className="animate-in">
      <div 
        className="glass" 
        style={{ 
          borderRadius: 20, 
          padding: '2.5rem 2rem', 
          marginBottom: '2rem', 
          position: 'relative', 
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          border: '1px solid var(--border-bright)'
        }}
      >
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          backgroundImage: `url(/assets/sessions_bg.png)`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          opacity: 0.1,
          zIndex: 0
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>My Stories</h1>
          <p style={{ color: 'var(--text-secondary)' }}>You have {sessions.length} saved stor{sessions.length !== 1 ? 'ies' : 'y'}</p>
        </div>
        <Link to="/sessions/new" className="btn btn-primary" style={{ position: 'relative', zIndex: 1 }}>
          <PlusCircle size={18} /> New Story
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-title">No stories yet</div>
          <p className="empty-state-sub">Start by recording your first story</p>
          <Link to="/sessions/new" className="btn btn-primary">
            <PlusCircle size={16} /> Start Recording
          </Link>
        </div>
      ) : (
        <div className="sessions-grid">
          {sessions.map(session => (
            <div key={session.id} className="card session-card" onClick={() => navigate(`/sessions/${session.id}`)}>
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${STATUS_BADGE[session.status] || 'badge-gray'}`}>
                    {session.status === 'analyzed' ? '✓ Analyzed' : '✎ Draft'}
                  </span>
                  {session.has_report && (
                    <span className="badge badge-amber">📄 Report</span>
                  )}
                  <button 
                    className={`btn btn-sm ${session.is_public ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '0.1rem 0.5rem', fontSize: '0.7rem', height: '22px', display: 'flex', gap: '4px', alignItems: 'center', opacity: session.is_public ? 1 : 0.7 }}
                    onClick={(e) => handleTogglePrivacy(e, session.id, session.is_public)}
                    title="Toggle Privacy"
                  >
                    {session.is_public ? <><Eye size={12} /> Public</> : <><EyeOff size={12} /> Private</>}
                  </button>
                </div>
                {confirmDeleteId === session.id ? (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>Sure?</span>
                    <button className="btn btn-danger btn-sm" style={{ padding: '0.2rem 0.6rem' }} onClick={e => handleDelete(e, session.id)} disabled={deleting === session.id}>Yes</button>
                    <button className="btn btn-ghost btn-sm" style={{ padding: '0.2rem 0.6rem' }} onClick={e => { e.stopPropagation(); setConfirmDeleteId(null) }}>No</button>
                  </div>
                ) : (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={e => { e.stopPropagation(); setConfirmDeleteId(session.id) }}
                    disabled={deleting === session.id}
                    title="Delete session"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="card-title">
                {(() => {
                  const name = (session.user_name && session.user_name !== 'Anonymous') 
                    ? session.user_name 
                    : (session.user_identifier && !session.user_identifier.startsWith('anonymous_') 
                        ? session.user_identifier 
                        : user?.name || 'Anonymous');
                  return name === 'Anonymous' ? 'My Story' : `${name}'s Story`;
                })()}
              </div>
              {session.title && session.title !== 'Untitled Session' && !session.title.startsWith('Session —') ? (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 500, marginTop: '-0.25rem' }}>
                  Topic: {session.title}
                </div>
              ) : <div style={{ marginBottom: '0.5rem' }} />}
              <p className="session-card-preview" style={{ marginTop: 0 }}>
                {session.raw_narrative || <em style={{ color: 'var(--text-muted)' }}>No narrative written yet…</em>}
              </p>
              <div className="session-card-meta">
                <span className="session-card-date">
                  <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                  {new Date(session.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); navigate(`/sessions/${session.id}`) }}>
                    <Edit3 size={13} /> Edit
                  </span>
                  {session.has_report && (
                    <span className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); navigate(`/sessions/${session.id}/report`) }}>
                      <FileText size={13} /> Report
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
