import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, FolderOpen, Mic, Brain, Shield, Heart, Info, ChevronDown, ChevronUp, Globe } from 'lucide-react'

// Simple accordion component for the trauma info
function TraumaAccordion({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, marginBottom: '0.75rem', overflow: 'hidden' }}>
      <button 
        onClick={() => setOpen(!open)}
        style={{ width: '100%', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'left', fontSize: '1rem' }}
      >
        {title}
        {open ? <ChevronUp size={18} style={{ color: 'var(--green-accent)' }} /> : <ChevronDown size={18} style={{ color: 'var(--green-accent)' }} />}
      </button>
      {open && (
        <div style={{ padding: '0 1.25rem 1.25rem 1.25rem', color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.9rem' }}>
          {children}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const heroImage = "/assets/hero_bg.png"

  return (
    <div className="animate-in">
      {/* Hero Section */}
      <div 
        className="glass" 
        style={{ 
          borderRadius: 24, 
          padding: '4rem 2rem', 
          marginBottom: '3rem', 
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid var(--border-bright)'
        }}
      >
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          backgroundImage: `url(${heroImage})`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          opacity: 0.15,
          zIndex: 0
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="home-hero-icon float-slow">🌿</div>
          <h1 className="home-title text-gradient" style={{ fontSize: '3.5rem', marginBottom: '1.5rem', position: 'relative', zIndex: 10, display: 'block' }}>
            Your voice matters
          </h1>
          <p className="home-sub" style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
            SafeVoice helps trauma survivors document their experiences in a safe, private, and structured way — 
            turning your story into clear, legally-useful documentation.
          </p>
          <div className="home-actions">
            <Link to="/sessions/new" className="btn btn-primary btn-lg">
              <PlusCircle size={20} /> Start New Story
            </Link>
            <Link to="/sessions" className="btn btn-secondary btn-lg">
              <FolderOpen size={20} /> My Stories
            </Link>
          </div>
        </div>
      </div>

      {/* The Problem Section */}
      <div className="animate-in delay-1" style={{ marginBottom: '5rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            ⚖️ THE PROBLEM
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            "The problem isn't the survivor. It's the system."
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            Legal systems demand precise, linear testimony — but trauma fractures memory. 
            The gap between how survivors remember and how systems listen leads to injustice.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Card 1 */}
          <div className="glass" style={{ textAlign: 'center', padding: '3rem 2rem', borderRadius: 24, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>🧠</div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: 700 }}>Fragmented Memory</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Traumatic events are stored as nonlinear fragments — flashes, emotions, and sensory details that resist chronological order.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass" style={{ textAlign: 'center', padding: '3rem 2rem', borderRadius: 24, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>⚖️</div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: 700 }}>Rigid Legal Requirements</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Courts demand precise, consistent, time-sequenced testimony. Inconsistency is treated as unreliability, not a symptom of trauma.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass" style={{ textAlign: 'center', padding: '3rem 2rem', borderRadius: 24, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>🔄</div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: 700 }}>Re-Traumatization</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Survivors are forced to retell their story multiple times to police, counselors, lawyers, and judges — deepening psychological harm.
            </p>
          </div>
        </div>
      </div>

      {/* Core Capabilities Section */}
      <div className="animate-in delay-2" style={{ marginBottom: '5rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            ✨ CORE CAPABILITIES
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            Purpose-Built for Healing & Justice
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            Every feature is designed with trauma-informed principles. No harsh prompts. No forced sequences. Just safe documentation.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {/* Card 1 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>📝</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Guided Testimony Builder</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Step-by-step documentation with skip, save-later, and "I'm unsure" options.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>🧩</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Memory Fragment Capture</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Record disconnected pieces — feelings, images, sounds — without needing exact order.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>🕰️</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>AI Timeline Reconstruction</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Our AI organizes your fragments into a probable chronological sequence automatically.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>📁</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Evidence Upload Vault</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Attach photos, documents, screenshots, and audio, auto-tagged by date and event.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>🎙️</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Voice-to-Testimony</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Speak naturally. Your words (and uploaded video) are transcribed into structured testimony.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(56,161,105,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.25rem' }}>📄</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Legal Export Generator</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Generate court-ready PDF reports with timeline, evidence, and BNS-mapped sections.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            🔄 HOW IT WORKS
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            From Fragment to Testimony
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            A gentle, four-step process that puts your emotional safety first.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          {/* Step 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--green-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', boxShadow: '0 10px 20px rgba(45, 138, 85, 0.25)' }}>
              1
            </div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Record Fragments</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Write, speak, or record memory fragments in any order, any language.
            </p>
          </div>

          {/* Step 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--green-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', boxShadow: '0 10px 20px rgba(45, 138, 85, 0.25)' }}>
              2
            </div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>AI Structures Timeline</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Our AI reads context clues and builds a chronological event sequence.
            </p>
          </div>

          {/* Step 3 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--green-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', boxShadow: '0 10px 20px rgba(45, 138, 85, 0.25)' }}>
              3
            </div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Attach Evidence</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Upload corroborating files into the encrypted evidence vault.
            </p>
          </div>

          {/* Step 4 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--green-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', boxShadow: '0 10px 20px rgba(45, 138, 85, 0.25)' }}>
              4
            </div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Export Legal Report</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Download a formatted, BNS-mapped PDF ready for legal use.
            </p>
          </div>
        </div>
      </div>

      {/* Trust & Safety Section */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            🔒 TRUST & SAFETY
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            Your Story, Absolutely Secured
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            We believe safety is a human right. SafeVoice is built on an absolute commitment to your privacy and emotional wellbeing.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,1)', border: '1px solid var(--border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', margin: '0 auto 1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>🔐</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>End-to-End Encryption</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>All data is encrypted on your device. We cannot read your story. Ever.</p>
          </div>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,1)', border: '1px solid var(--border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', margin: '0 auto 1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>💜</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Trauma-Sensitive Design</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>Colors, language, and pacing co-designed with psychologists to prevent distress.</p>
          </div>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,1)', border: '1px solid var(--border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', margin: '0 auto 1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>👁️</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Anonymous Mode</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>Use the platform without any account. Nothing is ever linked to your identity.</p>
          </div>
        </div>
      </div>

      {/* Your Journey Section */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            🌱 YOUR JOURNEY
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            Heal. Document. Share. <span className="text-gradient">Empower.</span>
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            Whether you want to document your truth, connect with support, or help bring justice to others — we're here for you.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
          {/* Card 1 */}
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📝</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Document Your Story</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1, marginBottom: '1.5rem' }}>Record your experience at your own pace using text, voice, or video. No pressure, no judgment.</p>
            <Link to="/sessions/new" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', borderRadius: 24 }}>Start Now</Link>
          </div>
          {/* Card 2 */}
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🤝</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Find Support</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1, marginBottom: '1.5rem' }}>Connect with trusted NGOs, legal aid, and trauma counselors in your area who can help.</p>
            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', borderRadius: 24 }}>View Resources</button>
          </div>
          {/* Card 3 */}
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📤</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Share Securely</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1, marginBottom: '1.5rem' }}>Generate time-limited, encrypted sharing tokens for legal professionals and advocates.</p>
            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', borderRadius: 24 }}>Learn More</button>
          </div>
          {/* Card 4 */}
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>💜</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Support the Cause</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1, marginBottom: '1.5rem' }}>Help us bring SafeVoice to more survivors worldwide. Every contribution extends our reach.</p>
            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', borderRadius: 24 }}>Donate</button>
          </div>
        </div>
      </div>

      {/* Survivor Stories (Community Voices) */}
          {/* Survivor Stories (Community Voices) */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
            <Globe color="var(--green-primary)" />
            Survivor Stories
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6, marginBottom: '2rem' }}>
            Read anonymized stories shared by others in our community, or share your own journey. You are not alone.
          </p>
          <Link to="/survivor-stories" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
            View Full Community Stories Page
          </Link>
        </div>
      </div>

      {/* Recovery Info Section */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            📖 RECOVERY INFORMATION
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            Understanding Trauma & Recovery
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            Knowledge is power. Learn about how trauma affects memory, what to expect during recovery, and how legal systems can work for you.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>📘</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>What is Trauma?</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>Traumatic experiences can shatter your sense of safety. Understanding what happened to your brain and body is the first step to healing.</p>
            <div style={{ color: 'var(--green-accent)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>Learn more →</div>
          </div>
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>💚</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Life After Trauma</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>Recovery isn't linear. Information about rehabilitation, coping strategies, boundaries, and rebuilding trust with yourself and others.</p>
            <div style={{ color: 'var(--green-accent)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>Learn more →</div>
          </div>
          <div className="glass" style={{ padding: '2rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <div style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>⚖️</div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 700 }}>Your Legal Rights</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>Survivors have legal protections. Learn about your rights under BNS, how to file a complaint, and how testimony is used in court.</p>
            <div style={{ color: 'var(--green-accent)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>Learn more →</div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="animate-in delay-3" style={{ marginBottom: '6rem', padding: '0 1rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--green-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            ❓ COMMON QUESTIONS
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            Frequently Asked Questions
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            We understand you may have concerns. Here are answers to the most common questions about SafeVoice.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <TraumaAccordion title="Is SafeVoice really safe and private?">
            Yes. By default, all your sessions and evidence are securely encrypted and stored locally on your device or in a private, encrypted vault that only you can access. We cannot read your stories, and no data is shared with third parties without your explicit permission.
          </TraumaAccordion>
          <TraumaAccordion title="What if I can't remember things in order?">
            That is completely normal. Trauma naturally fragments memory. SafeVoice is uniquely designed to let you record disconnected feelings, images, and sounds in any order. Our AI will help structure and organize a timeline for you automatically.
          </TraumaAccordion>
          <TraumaAccordion title="What if I change my story later?">
            Your narrative is safely version-controlled. You can append new memories or clarify existing ones at any time without erasing your original documentation, which is crucial for legal transparency.
          </TraumaAccordion>
          <TraumaAccordion title="Can I use SafeVoice without creating an account?">
            Yes, our Anonymous Mode allows you to document everything strictly on your local device. Note that if you clear your browser data in Anonymous Mode, your local entries may be lost, so we recommend exporting your PDF summaries.
          </TraumaAccordion>
          <TraumaAccordion title="Will my testimony hold up in court?">
            SafeVoice is designed in consultation with legal experts. The Export Legal Report generates PDF documentation that accurately organizes timelines and corroborating evidence into a format that honors legal standards (including BNS-mapped sections). While the platform aids documentation, always consult a lawyer for specific legal advice.
          </TraumaAccordion>
          <TraumaAccordion title="What languages are supported?">
            You can write or speak in any language. Our AI processor automatically detects, translates, and structures the narrative while retaining the original sentiment and expressions to ensure your truth remains uncompromised.
          </TraumaAccordion>
        </div>
      </div>

      {/* Find Help Now section */}
      <div className="animate-in delay-3" style={{ marginBottom: '2rem', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--danger)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            🆘 FIND HELP NOW
          </div>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif', color: 'var(--text-primary)', marginBottom: '1.25rem', fontWeight: 800 }}>
            You Are Not Alone
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            If you or someone you know is in danger, reach out to these trusted organizations immediately.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800, marginBottom: '1rem' }}>IN Women Helpline<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(India)</span></h4>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--green-primary)', marginBottom: '1rem' }}>181</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>24/7 toll-free helpline for women facing violence or abuse.</p>
          </div>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800, marginBottom: '1rem' }}>IN National Commission<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>for Women</span></h4>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green-primary)', marginBottom: '1rem' }}>7827-170-<br/>170</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>Report filing and legal support for women's rights violations.</p>
          </div>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800, marginBottom: '1rem' }}>IN Childline India<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>&nbsp;</span></h4>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--green-primary)', marginBottom: '1rem' }}>1098</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>24-hour helpline for children in need of care and protection.</p>
          </div>
          <div className="glass" style={{ padding: '2.5rem 1.5rem', borderRadius: 20, border: '1px solid var(--border)', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800, marginBottom: '1rem' }}>International Rescue<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>&nbsp;</span></h4>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--green-primary)', marginBottom: '1rem' }}>rescue.org</div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>Global humanitarian aid for refugees and displaced populations.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
