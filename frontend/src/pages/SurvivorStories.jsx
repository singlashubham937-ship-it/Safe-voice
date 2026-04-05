import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Edit3, Eye, ArrowLeft, Clock, MapPin, Scale, AlertTriangle, Search, Shield, Heart } from 'lucide-react'
import { sessionApi } from '../api'
import { useAuth } from '../context/AuthContext'

export default function SurvivorStories() {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedStory, setSelectedStory] = useState(null)
  const [storyReport, setStoryReport] = useState(null)
  const [loadingReport, setLoadingReport] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const { user } = useAuth()

  const filteredStories = stories.filter(s => {
    if (!searchTerm) return true
    const term = searchTerm.toLowerCase()
    const matchName = s.user_name && s.user_name.toLowerCase().includes(term)
    const matchId = s.user_identifier && s.user_identifier.toLowerCase().includes(term)
    const matchTitle = s.title && s.title.toLowerCase().includes(term)
    return matchName || matchId || matchTitle
  })

  useEffect(() => {
    async function loadStories() {
      try {
        const { data } = await sessionApi.getPublic()
        setStories(data)
      } catch (err) {
        console.error('Error fetching survivor stories:', err)
      } finally {
        setLoading(false)
      }
    }
    loadStories()
  }, [])

  async function viewFullReport(story) {
    setSelectedStory(story)
    setLoadingReport(true)
    try {
      const { data } = await sessionApi.getPublicStory(story.id)
      if (data.structured_report) {
        setStoryReport(typeof data.structured_report === 'string' ? JSON.parse(data.structured_report) : data.structured_report)
      } else {
        setStoryReport(null)
      }
    } catch (err) {
      console.error('Could not load full report, using narrative view', err)
      setStoryReport(null)
    } finally {
      setLoadingReport(false)
    }
  }

  function closeReport() {
    setSelectedStory(null)
    setStoryReport(null)
  }

  // ---------- FULL REPORT VIEW ----------
  if (selectedStory) {
    return (
      <div className="animate-in" style={{ maxWidth: 820, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <button onClick={closeReport} className="btn btn-ghost btn-sm">
            <ArrowLeft size={15} /> Back to Stories
          </button>
        </div>

        {/* Header */}
        <div
          className="glass animate-in"
          style={{
            padding: '2.5rem 2rem', borderRadius: 20, marginBottom: '1.5rem',
            background: 'linear-gradient(135deg, rgba(56,161,105,0.08), rgba(72,187,120,0.04))',
            border: '1px solid var(--border-bright)', position: 'relative', overflow: 'hidden'
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, var(--green-primary), var(--green-accent))' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.5rem' }}>
                <Shield size={16} style={{ color: 'var(--green-accent)' }} />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--green-accent)' }}>Public Survivor Report</span>
              </div>
              <h1 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>
                {(() => {
                  const name = (selectedStory.user_name && selectedStory.user_name !== 'Anonymous') 
                    ? selectedStory.user_name 
                    : (selectedStory.user_identifier && !selectedStory.user_identifier.startsWith('anonymous_') 
                        ? selectedStory.user_identifier 
                        : user?.name || 'Anonymous');
                  return name === 'Anonymous' ? 'Anonymous Story' : `${name}'s Story`;
                })()}
              </h1>
              {selectedStory.title && selectedStory.title !== 'Untitled Session' && !selectedStory.title.startsWith('Session —') && (
                <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Topic: {selectedStory.title}
                </div>
              )}
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {new Date(selectedStory.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        {loadingReport ? (
          <div className="loading-screen" style={{ minHeight: '30vh' }}>
            <div className="spinner" />
            <span>Loading full report...</span>
          </div>
        ) : storyReport ? (
          <>
            {/* Summary */}
            <div className="card report-section animate-in delay-1" style={{ marginBottom: '1.25rem' }}>
              <div className="report-section-title">📋 AI Analysis Summary</div>
              <div style={{ lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: '1rem' }}>
                {storyReport.summary?.split('\n\n').map((para, i) => (
                  <p key={i} style={{ marginBottom: '1rem' }}>{para}</p>
                ))}
              </div>
            </div>

            {/* Narrative */}
            <div className="card report-section animate-in delay-1" style={{ marginBottom: '1.25rem' }}>
              <div className="report-section-title">📖 Full Anonymized Narrative</div>
              <div style={{ lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: '1rem', fontStyle: 'italic', background: 'rgba(56,161,105,0.03)', padding: '1.5rem', borderRadius: 12, borderLeft: '4px solid var(--green-accent)' }}>
                "{selectedStory.anonymized_narrative || 'Narrative not available.'}"
              </div>
            </div>

            {/* Timeline */}
            {storyReport.timeline?.length > 0 && (
              <div className="card report-section animate-in delay-2" style={{ marginBottom: '1.25rem' }}>
                <div className="report-section-title">🕐 Event Timeline</div>
                <div style={{ position: 'relative', paddingLeft: '2rem' }}>
                  <div style={{ position: 'absolute', left: '0.5rem', top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--green-primary), var(--green-accent))' }} />
                  {storyReport.timeline.map((evt, i) => (
                    <div key={evt.id || i} style={{ marginBottom: '1.5rem', position: 'relative' }}>
                      <div style={{ position: 'absolute', left: '-1.75rem', top: '0.4rem', width: 12, height: 12, borderRadius: '50%', background: 'var(--green-primary)', border: '2px solid #fff', boxShadow: '0 0 0 2px var(--green-primary)' }} />
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                        {evt.date && <span style={{ fontSize: '0.75rem', background: 'rgba(56,161,105,0.1)', color: 'var(--green-primary)', padding: '2px 10px', borderRadius: 6, fontWeight: 600 }}><Clock size={10} style={{ display: 'inline', marginRight: 3 }} />{evt.date} {evt.time ? `• ${evt.time}` : ''}</span>}
                        {evt.location && <span style={{ fontSize: '0.75rem', background: 'rgba(59,130,246,0.08)', color: '#3b82f6', padding: '2px 10px', borderRadius: 6, fontWeight: 600 }}><MapPin size={10} style={{ display: 'inline', marginRight: 3 }} />{evt.location}</span>}
                      </div>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>{evt.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Details */}
            {storyReport.keyDetails && (
              <div className="card report-section animate-in delay-2" style={{ marginBottom: '1.25rem' }}>
                <div className="report-section-title">🔍 Key Details</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                  {storyReport.keyDetails.people?.length > 0 && (
                    <div style={{ background: 'rgba(56,161,105,0.04)', padding: '1rem', borderRadius: 12 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>👤 People Involved</div>
                      {storyReport.keyDetails.people.map((p, i) => <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 2 }}>• {p}</div>)}
                    </div>
                  )}
                  {storyReport.keyDetails.places?.length > 0 && (
                    <div style={{ background: 'rgba(59,130,246,0.04)', padding: '1rem', borderRadius: 12 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>📍 Places</div>
                      {storyReport.keyDetails.places.map((p, i) => <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 2 }}>• {p}</div>)}
                    </div>
                  )}
                  <div style={{ background: 'rgba(245,158,11,0.04)', padding: '1rem', borderRadius: 12 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>📅 Timeframe</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{storyReport.keyDetails.timeframe || 'N/A'}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Emotions */}
            {storyReport.emotions?.length > 0 && (
              <div className="card report-section animate-in delay-2" style={{ marginBottom: '1.25rem' }}>
                <div className="report-section-title">💜 Emotional Assessment</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {storyReport.emotions.map((e, i) => (
                    <div key={i} style={{ background: e.intensity === 'high' ? 'rgba(239,68,68,0.08)' : e.intensity === 'medium' ? 'rgba(245,158,11,0.08)' : 'rgba(59,130,246,0.08)', padding: '0.75rem 1rem', borderRadius: 12, border: `1px solid ${e.intensity === 'high' ? 'rgba(239,68,68,0.15)' : e.intensity === 'medium' ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.15)'}` }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 2 }}>{e.label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{e.context}</div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: e.intensity === 'high' ? '#ef4444' : e.intensity === 'medium' ? '#f59e0b' : '#3b82f6', marginTop: 4 }}>{e.intensity} intensity</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Evidence Needs */}
            {storyReport.evidenceNeeds?.length > 0 && (
              <div className="card report-section animate-in delay-3" style={{ marginBottom: '1.25rem' }}>
                <div className="report-section-title"><Search size={16} /> Suggested Evidence</div>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {storyReport.evidenceNeeds.map((e, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem', background: 'rgba(56,161,105,0.03)', borderRadius: 8 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green-accent)', marginTop: 6, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{e}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LEGAL ASSESSMENT */}
            {storyReport.legalAssessment?.length > 0 && (
              <div className="card report-section animate-in delay-3" style={{ marginBottom: '1.25rem', background: 'rgba(99,102,241,0.03)', borderLeft: '4px solid #6366f1' }}>
                <div className="report-section-title" style={{ color: '#6366f1' }}><Scale size={16} /> Applicable Legal Sections (IPC / BNS)</div>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {storyReport.legalAssessment.map((l, i) => (
                    <div key={i} style={{ background: '#fff', padding: '1rem 1.25rem', borderRadius: 12, border: '1px solid rgba(99,102,241,0.12)' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#6366f1', marginBottom: 4 }}>{l.law}</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, marginBottom: 4 }}>{l.crime}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>⚖️ {l.punishment}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inconsistencies */}
            {storyReport.inconsistencies?.length > 0 && storyReport.inconsistencies[0] !== '' && (
              <div className="card report-section animate-in delay-3" style={{ marginBottom: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
                <div className="report-section-title" style={{ color: '#f59e0b' }}><AlertTriangle size={16} /> Noted Inconsistencies</div>
                {storyReport.inconsistencies.map((inc, i) => (
                  <div key={i} style={{ padding: '0.5rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>⚠️ {inc}</div>
                ))}
              </div>
            )}

            {/* Confidence */}
            {storyReport.confidenceOverall && (
              <div className="card report-section animate-in delay-3" style={{ marginBottom: '1.25rem', textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Overall Confidence Score</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: storyReport.confidenceOverall > 0.8 ? 'var(--green-primary)' : '#f59e0b' }}>{Math.round(storyReport.confidenceOverall * 100)}%</div>
                {storyReport.notes && <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{storyReport.notes}</div>}
              </div>
            )}
          </>
        ) : (
          /* Fallback: show just the narrative if no structured report */
          <div className="card report-section animate-in delay-1" style={{ marginBottom: '1.25rem' }}>
            <div className="report-section-title">📖 Full Story</div>
            <div style={{ lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: '1rem', fontStyle: 'italic', background: 'rgba(56,161,105,0.03)', padding: '1.5rem', borderRadius: 12, borderLeft: '4px solid var(--green-accent)' }}>
              "{selectedStory.anonymized_narrative || 'Content not available.'}"
            </div>
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>This story has not yet been analyzed by our AI engine. Only the raw narrative is available.</p>
          </div>
        )}
      </div>
    )
  }

  // ---------- STORIES LISTING VIEW ----------
  return (
    <div className="animate-in" style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
          Survivor Stories
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto', lineHeight: 1.6 }}>
          A safe, public space where survivors share their anonymized accounts. By giving voice to these experiences, we break the silence and build a supportive community.
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ maxWidth: 500, margin: '0 auto 3rem auto', position: 'relative' }}>
        <Search size={20} style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search stories by Unique ID / Username..." 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ width: '100%', padding: '14px 14px 14px 52px', borderRadius: 100, border: '1px solid var(--border)', fontSize: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', outline: 'none' }}
        />
      </div>

      {loading ? (
        <div className="loading-screen" style={{ minHeight: '40vh' }}>
          <div className="spinner" />
          <span>Loading survivor stories...</span>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {filteredStories.length === 0 ? (
            searchTerm ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1 / -1', padding: '3rem 0', fontSize: '1.1rem' }}>
                No stories found for username "{searchTerm}"
              </div>
            ) : (
              [
                { id: 'mock1', user_name: 'Anonymous', user_identifier: 'anonymous_survivor_1', title: 'Finding My Voice After 5 Years', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), anonymized_narrative: 'For years I thought it was my fault. Documentation here helped me realize it was a systemic issue at my old workplace. Speaking out was the hardest but most freeing thing I have ever done. If you are reading this, do not give up.' },
                { id: 'mock2', user_name: 'Anonymous', user_identifier: 'anonymous_survivor_2', title: 'Anonymous: A Journey to Healing', created_at: new Date(Date.now() - 86400000 * 12).toISOString(), anonymized_narrative: 'When the incident happened, my mind went completely blank. I could not put the pieces together. Using this tool to dump fragments of my memory eventually formed a clear picture. The legal report it generated led to a formal investigation.' },
                { id: 'mock3', user_name: 'Anonymous', user_identifier: 'anonymous_survivor_3', title: 'Breaking the Cycle', created_at: new Date(Date.now() - 86400000 * 20).toISOString(), anonymized_narrative: 'I documented everything in private. It took me three months to finally press the Share Publicly button. Knowing that my story is out there helping someone else recognize the signs of abuse is what gives me strength today.' }
              ].map(story => (
                <StoryCard key={story.id} story={story} currentUser={user} onViewReport={viewFullReport} />
              ))
            )
          ) : (
            filteredStories.map(story => (
              <StoryCard key={story.id} story={story} currentUser={user} onViewReport={viewFullReport} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function StoryCard({ story, currentUser, onViewReport }) {
  const narrative = story.anonymized_narrative || 'Story content not available.'
  const displayNarrative = narrative.length > 180 ? narrative.slice(0, 180) + '...' : narrative
  const isOwner = currentUser && story.user_id === currentUser.id
  
  const displayName = (story.user_name && story.user_name !== 'Anonymous') 
    ? story.user_name 
    : (story.user_identifier && !story.user_identifier.startsWith('anonymous_')
        ? story.user_identifier 
        : (isOwner ? currentUser?.name : 'Anonymous'));

  return (
    <div style={{
      background: '#fff',
      padding: '2rem',
      borderRadius: 16,
      border: '1px solid var(--border)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'default'
    }}>
      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
        {displayName === 'Anonymous' ? 'Anonymous Story' : `${displayName}'s Story`}
      </div>
      {story.title && story.title !== 'Untitled Session' && !story.title.startsWith('Session —') && (
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 500 }}>
          Topic: {story.title}
        </div>
      )}
      <div style={{ fontSize: '0.8rem', color: 'var(--green-accent)', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
        {new Date(story.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
      <div style={{
        fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.7, flex: 1,
        fontStyle: 'italic', background: 'rgba(56,161,105,0.02)', padding: '1.25rem',
        borderRadius: 12, borderLeft: '4px solid var(--green-accent)', marginBottom: '1rem',
      }}>
        "{displayNarrative}"
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
        <button
          onClick={() => onViewReport(story)}
          style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, padding: 0, textDecoration: 'none' }}
        >
          <Eye size={16} /> View Full Story Report
        </button>

        {isOwner && (
          <Link to={`/sessions/${story.id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
            <Edit3 size={14} /> Edit Story
          </Link>
        )}
      </div>
    </div>
  )
}
