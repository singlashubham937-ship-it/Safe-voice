import { Outlet, NavLink } from 'react-router-dom'
import { Home, FolderOpen, PlusCircle, Shield, User, ChevronRight, Globe, Wind } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="layout">
      <nav className="navbar">
        <NavLink to="/" className="navbar-brand">
          <div className="navbar-logo">🌿</div>
          <div>
            <div className="navbar-title">SafeVoice</div>
            <div className="navbar-subtitle">Narrative Documentation</div>
          </div>
        </NavLink>
        <div className="navbar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>
            <Home size={15} /> Home
          </NavLink>
          {user && (
            <>
              <NavLink to="/sessions" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <FolderOpen size={15} /> My Stories
              </NavLink>
              <NavLink to="/sessions/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <PlusCircle size={15} /> New Story
              </NavLink>
              <NavLink to="/survivor-stories" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Globe size={15} /> Survivor Stories
              </NavLink>
              <NavLink to="/cooldown" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Wind size={15} /> Cooldown
              </NavLink>
            </>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {user ? (
            <NavLink 
              to="/profile"
              className="profile-section" 
              style={{ textDecoration: 'none' }}
              title="Secure Profile"
            >
              <div 
                style={{ 
                  padding: '5px 12px', 
                  borderRadius: 100, 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 10,
                  border: '1px solid var(--border)',
                  background: 'rgba(56,161,105,0.06)',
                  transition: 'background 0.2s',
                  cursor: 'pointer'
                }}
              >
                <div style={{ 
                  width: 32, height: 32, borderRadius: 10, 
                  background: 'linear-gradient(135deg, var(--green-primary), var(--green-accent))', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.9rem', fontWeight: 700, color: 'white',
                  boxShadow: '0 4px 12px rgba(56, 161, 105, 0.3)'
                }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.01rem' }}>
                  {user.name || 'User'}
                </span>
                <ChevronRight size={14} style={{ opacity: 0.5, color: 'var(--text-muted)' }} />
              </div>
            </NavLink>
          ) : (
            <NavLink to="/auth" className="btn btn-primary btn-sm">Sign In / Sign Up</NavLink>
          )}
          
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--green-accent)' }}>
            <Shield size={13} /> <span>Forensic Secure</span>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
