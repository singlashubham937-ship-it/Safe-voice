import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Shield, Mail, Phone, ChevronRight, User, KeyRound, UserPlus, X, ArrowLeft, Lock } from 'lucide-react';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const { login, savedAccounts, removeAccount } = useAuth();
  const navigate = useNavigate();

  // Views: 'chooser' | 'login' | 'register' | 'forgot' | 'forgot-otp' | 'forgot-reset'
  const [view, setView] = useState(savedAccounts.length > 0 ? 'chooser' : 'login');
  const [method, setMethod] = useState('email');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return toast.error('Please enter your email or phone number');
    if (!password) return toast.error('Please enter your password');
    if (view === 'register' && !name.trim()) return toast.error('Full name is required');

    setLoading(true);
    try {
      let data;
      if (view === 'register') {
        const res = await authApi.register({ name, age, gender, identifier, type: method, password });
        data = res.data;
        toast.success('Vault Successfully Created');
      } else {
        const res = await authApi.login(identifier, password);
        data = res.data;
        toast.success('Identity Verified. Welcome back.');
      }
      login(data.user, data.token);
      navigate('/sessions');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) return toast.error('Please enter your registered email or phone');
    setLoading(true);
    try {
      await authApi.forgotPassword(forgotIdentifier.trim());
      toast.success('OTP sent! Check your registered contact & the server console.');
      setView('forgot-otp');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerify = async (e) => {
    e.preventDefault();
    if (!forgotOtp.trim()) return toast.error('Please enter the OTP');
    if (!newPassword) return toast.error('Please enter your new password');
    if (newPassword !== confirmPassword) return toast.error('Passwords do not match');
    if (newPassword.length < 6) return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      await authApi.resetPassword(forgotIdentifier.trim(), forgotOtp.trim(), newPassword);
      toast.success('Password reset! Please sign in with your new password.');
      setForgotOtp(''); setNewPassword(''); setConfirmPassword('');
      setView('login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = (account) => {
    login(account, account.token);
    navigate('/sessions');
    toast.success(`Switched to ${account.name}'s vault.`);
  };

  const goBack = () => {
    if (view === 'forgot' || view === 'forgot-otp') setView('login');
    else if (savedAccounts.length > 0) setView('chooser');
    else setView('login');
  };

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass animate-in" style={{ width: '100%', maxWidth: 480, borderRadius: 32, padding: '3rem 2.5rem', position: 'relative', overflow: 'hidden', border: '1px solid var(--border-bright)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(/assets/auth_bg.png)`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.15, zIndex: 0 }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg, var(--primary), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 30px rgba(99, 102, 241, 0.4)' }}>
              {view.startsWith('forgot') ? <Lock size={32} color="white" /> : <Shield size={32} color="white" />}
            </div>
            <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.4rem', fontWeight: 800 }}>
              {view === 'chooser' ? 'Choose Account'
                : view === 'register' ? 'Forensic Vault'
                : view === 'forgot' ? 'Reset Password'
                : view === 'forgot-otp' ? 'Enter OTP'
                : 'Secure Access'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {view === 'chooser' ? 'Select a saved vault or add a new account.'
                : view === 'register' ? 'Establish your identity for secure encryption.'
                : view === 'forgot' ? 'Enter your registered email or phone to receive a reset OTP.'
                : view === 'forgot-otp' ? `Enter the OTP sent to ${forgotIdentifier} and choose a new password.`
                : 'Enter your credentials to access your records.'}
            </p>
          </div>

          {/* ── ACCOUNT CHOOSER ── */}
          {view === 'chooser' && (
            <div className="animate-in">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {savedAccounts.map(account => (
                  <div key={account.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '0.85rem 1rem', cursor: 'pointer', transition: 'all 0.2s' }}
                    onClick={() => handleSwitchAccount(account)}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(99,102,241,0.12)'}
                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                    <div style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0, background: 'linear-gradient(135deg, var(--primary), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 800, color: 'white' }}>
                      {account.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem', marginBottom: 2 }}>{account.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{account.identifier}</div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); removeAccount(account.id); if (savedAccounts.length <= 1) setView('login'); }}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: 8, display: 'flex', transition: 'color 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.color = '#f87171'}
                      onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost w-full" style={{ border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 20, padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}
                onClick={() => setView('login')}>
                <UserPlus size={18} /> Use another account
              </button>
            </div>
          )}

          {/* ── LOGIN / REGISTER ── */}
          {(view === 'login' || view === 'register') && (
            <>
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4, marginBottom: '1.5rem' }}>
                <button type="button" style={{ flex: 1, padding: '0.6rem', borderRadius: 10, fontSize: '0.9rem', fontWeight: 600, background: view === 'login' ? 'var(--primary)' : 'transparent', color: view === 'login' ? 'white' : 'var(--text-muted)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                  onClick={() => { setView('login'); setIdentifier(''); setPassword(''); }}>Sign In</button>
                <button type="button" style={{ flex: 1, padding: '0.6rem', borderRadius: 10, fontSize: '0.9rem', fontWeight: 600, background: view === 'register' ? 'var(--primary)' : 'transparent', color: view === 'register' ? 'white' : 'var(--text-muted)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                  onClick={() => { setView('register'); setIdentifier(''); setPassword(''); }}>Create Vault</button>
              </div>

              <form onSubmit={handleAuth} className="animate-in" key={view}>
                {view === 'register' && (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.2rem' }}>
                      <button type="button" className="btn btn-ghost" style={{ background: method === 'email' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)', border: method === 'email' ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent', color: method === 'email' ? '#60a5fa' : 'var(--text-muted)' }} onClick={() => setMethod('email')}>
                        <Mail size={16} style={{ marginRight: 6 }} /> Email
                      </button>
                      <button type="button" className="btn btn-ghost" style={{ background: method === 'phone' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)', border: method === 'phone' ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent', color: method === 'phone' ? '#10b981' : 'var(--text-muted)' }} onClick={() => setMethod('phone')}>
                        <Phone size={16} style={{ marginRight: 6 }} /> Phone
                      </button>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <div style={{ position: 'relative' }}>
                        <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="form-input" style={{ paddingLeft: '2.8rem' }} value={name} onChange={e => setName(e.target.value)} placeholder="Legal or preferred name" />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Age</label>
                        <input className="form-input" type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Age" min="1" max="120" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Gender</label>
                        <select className="form-select" value={gender} onChange={e => setGender(e.target.value)}>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Non-binary">Non-binary</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label className="form-label">{view === 'login' ? 'Unique Username / ID' : (method === 'email' ? 'Username or Email' : 'Phone Number')}</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="form-input" style={{ paddingLeft: '2.8rem' }} type={view === 'register' && method === 'email' ? 'email' : 'text'} value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder={view === 'login' ? 'Enter your unique Username or ID' : (method === 'email' ? 'Choose a unique Username or Email' : '+91 XXXXX XXXXX')} />
                  </div>
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label className="form-label" style={{ margin: 0 }}>Secure Password</label>
                    {view === 'login' && (
                      <button type="button" onClick={() => { setForgotIdentifier(identifier); setView('forgot'); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600, padding: 0 }}>
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="form-input" style={{ paddingLeft: '2.8rem', letterSpacing: '0.1rem' }} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                  </div>
                </div>

                <button className="btn btn-primary btn-lg w-full" disabled={loading} style={{ marginTop: '1.5rem', borderRadius: 16 }}>
                  {loading ? 'Processing...' : (view === 'login' ? 'Access My Vault' : 'Initialize Vault')} <ChevronRight size={18} />
                </button>

                {savedAccounts.length > 0 && (
                  <button type="button" style={{ width: '100%', marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setView('chooser')}>
                    ← Back to saved accounts
                  </button>
                )}
              </form>
            </>
          )}

          {/* ── FORGOT PASSWORD: STEP 1 — Enter Identifier ── */}
          {view === 'forgot' && (
            <form onSubmit={handleForgotRequest} className="animate-in">
              <div className="form-group">
                <label className="form-label">Registered Email or Phone</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="form-input" style={{ paddingLeft: '2.8rem' }} type="text" value={forgotIdentifier} onChange={e => setForgotIdentifier(e.target.value)} placeholder="your@email.com or +91 XXXXX XXXXX" autoFocus />
                </div>
              </div>
              <button className="btn btn-primary btn-lg w-full" disabled={loading} style={{ marginTop: '1.5rem', borderRadius: 16 }}>
                {loading ? 'Sending OTP...' : 'Send Reset OTP'} <ChevronRight size={18} />
              </button>
              <button type="button" style={{ width: '100%', marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={goBack}>
                <ArrowLeft size={14} /> Back to Sign In
              </button>
            </form>
          )}

          {/* ── FORGOT PASSWORD: STEP 2 — OTP + New Password ── */}
          {view === 'forgot-otp' && (
            <form onSubmit={handleForgotVerify} className="animate-in">
              <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 14, padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                📨 An OTP has been sent to <strong style={{ color: 'white' }}>{forgotIdentifier}</strong>. Check your device or the backend console for the code. It expires in 10 minutes.
              </div>

              <div className="form-group">
                <label className="form-label">6-Digit OTP</label>
                <input className="form-input" type="text" maxLength={6} value={forgotOtp} onChange={e => setForgotOtp(e.target.value.replace(/\D/g, ''))} placeholder="Enter 6-digit code" style={{ letterSpacing: '0.2rem', fontSize: '1.2rem', textAlign: 'center' }} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="form-input" style={{ paddingLeft: '2.8rem', letterSpacing: '0.1rem' }} type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 6 characters" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="form-input" style={{ paddingLeft: '2.8rem', letterSpacing: '0.1rem' }} type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" />
                </div>
              </div>

              <button className="btn btn-primary btn-lg w-full" disabled={loading} style={{ marginTop: '1rem', borderRadius: 16 }}>
                {loading ? 'Resetting...' : 'Reset Password'} <ChevronRight size={18} />
              </button>
              <button type="button" style={{ width: '100%', marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => setView('forgot')}>
                <ArrowLeft size={14} /> Resend OTP
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
