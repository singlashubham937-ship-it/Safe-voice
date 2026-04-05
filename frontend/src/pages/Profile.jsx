import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, LogOut, Shield, ChevronLeft, UserPlus, Users, X } from 'lucide-react';

export default function Profile() {
  const { user, logout, savedAccounts, removeAccount } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const otherAccounts = savedAccounts.filter(a => a.id !== user.id);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', animation: 'fadeIn 0.4s ease-out' }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.8 }}
      >
        <ChevronLeft size={18} /> Back
      </button>

      {/* Active Account Card */}
      <div className="glass" style={{
        padding: '3rem',
        borderRadius: 32,
        border: '1px solid var(--border-bright)',
        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
        position: 'relative',
        overflow: 'hidden',
        marginBottom: '1.5rem'
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: 120,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(20, 184, 166, 0.2))',
          borderBottom: '1px solid rgba(255,255,255,0.05)'
        }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Avatar */}
          <div style={{
            width: 96, height: 96, borderRadius: '28px',
            background: 'linear-gradient(135deg, var(--primary), var(--teal))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.5rem', fontWeight: 800, color: 'white',
            boxShadow: '0 10px 30px rgba(99, 102, 241, 0.4)',
            marginBottom: '1.5rem', marginTop: '-1rem',
            border: '4px solid #0f172a'
          }}>
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
            {user.name || 'Secure User'}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--green-accent)', fontSize: '0.9rem', fontWeight: 600, background: 'rgba(16, 185, 129, 0.1)', padding: '6px 16px', borderRadius: 20, marginBottom: '2.5rem' }}>
            <Shield size={16} /> Active Vault
          </div>

          {/* Credentials */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <User size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>Full Name</div>
                <div style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 500 }}>{user.name}</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                {user.auth_type === 'email' ? <Mail size={22} /> : <Phone size={22} />}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
                  {user.auth_type === 'email' ? 'Primary Email' : 'Phone Number'}
                </div>
                <div style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 500 }}>{user.identifier}</div>
              </div>
            </div>
          </div>

          {/* Sign Out (keeps in saved accounts) */}
          <button
            onClick={() => { logout(); navigate('/auth'); }}
            className="btn"
            style={{
              width: '100%', padding: '1.2rem', borderRadius: 20,
              background: 'rgba(239, 68, 68, 0.1)', color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              fontSize: '1rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
              transition: 'all 0.2s ease', cursor: 'pointer'
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
          >
            <LogOut size={20} /> Sign Out
          </button>
        </div>
      </div>

      {/* Other Saved Accounts */}
      {(otherAccounts.length > 0 || true) && (
        <div className="glass" style={{ padding: '1.5rem', borderRadius: 24, border: '1px solid var(--border-bright)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06rem', fontWeight: 700 }}>
            <Users size={15} /> Saved Accounts
          </div>

          {otherAccounts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>No other accounts saved.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
              {otherAccounts.map(account => (
                <div
                  key={account.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '0.75rem 1rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  onClick={() => { navigate('/auth'); }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                    {account.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{account.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{account.identifier}</div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); removeAccount(account.id); }}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: 8, display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}
                    title="Remove from saved accounts"
                    onMouseOver={e => e.currentTarget.style.color = '#f87171'}
                    onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => { logout(); navigate('/auth'); }}
            style={{ width: '100%', padding: '0.85rem', borderRadius: 16, background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.12)', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
          >
            <UserPlus size={16} /> Add another account
          </button>
        </div>
      )}
    </div>
  );
}
