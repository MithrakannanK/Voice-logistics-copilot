import React, { useState, useEffect } from 'react';
import { 
  KeyRound, 
  Power
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function AuthScreen({ isOnline, setIsOnline }) {
  const [profile, setProfile] = useState(null);
  const [loginEmail, setLoginEmail] = useState('alex.mercer@deliverycopilot.io');
  const [loginPass, setLoginPass] = useState('••••••••••••');
  const [authSuccessNotice, setAuthSuccessNotice] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/profile`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (err) {
        console.error('Failed to load driver profile:', err);
      }
    };
    fetchProfile();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass })
      });
      if (res.ok) {
        setAuthSuccessNotice('Authenticated successfully. JWT session active.');
        setTimeout(() => setAuthSuccessNotice(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Driver Profile &amp; Authentication</h1>
          <p className="body-lg">Identity Verification, Shift Management &amp; Fleet Telemetry</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px' }}>
        
        {/* Profile Card */}
        <div className="copilot-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', paddingBottom: '20px', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-cyan) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 800,
              color: '#070B14'
            }}>
              AM
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#FFF' }}>
                  {profile?.name || 'Alex Mercer'}
                </h2>
                <span className="status-pill pill-delivered">Active Shift</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Senior Delivery Logistics Specialist · Fleet Hub Springfield #4
              </p>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginTop: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Driver ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF', marginTop: '2px' }}>{profile?.id || 'DRV-001'}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Rating</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-cyan)', marginTop: '2px' }}>
                ⭐ {profile?.rating || '4.96 / 5.0'} (1,420 drops)
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Phone</div>
              <div style={{ fontSize: '14px', color: '#FFF', marginTop: '2px' }}>{profile?.phone || '+1 (555) 321-9876'}</div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Assigned Vehicle</div>
              <div style={{ fontSize: '14px', color: '#FFF', marginTop: '2px' }}>{profile?.vehicle_type || 'Rivian EDV-700'}</div>
            </div>
          </div>

          {/* Shift status switch */}
          <div style={{
            marginTop: '24px',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#FFF' }}>Dispatch Availability</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {isOnline ? 'Accepting automated route drop assignments' : 'Paused / Offline for rest break'}
              </div>
            </div>

            <button
              onClick={() => setIsOnline(!isOnline)}
              className={isOnline ? 'copilot-btn copilot-btn-cyan' : 'copilot-btn copilot-btn-outline'}
              style={{ padding: '8px 18px', fontSize: '13px' }}
            >
              <Power size={16} />
              <span>{isOnline ? 'Go Offline' : 'Go Online'}</span>
            </button>
          </div>
        </div>

        {/* Security & Authentication */}
        <div className="copilot-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFF', marginBottom: '8px' }}>
            Biometric &amp; JWT Security
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            End-to-end encrypted dispatch authentication and telematics token verification.
          </p>

          {authSuccessNotice && (
            <div style={{
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--status-delivered)',
              fontSize: '13px',
              fontWeight: 600,
              marginBottom: '16px'
            }}>
              ✓ {authSuccessNotice}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Fleet Account Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: '#FFF',
                  marginTop: '6px',
                  outline: 'none',
                  fontSize: '14px'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Security Pin / Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: '#FFF',
                  marginTop: '6px',
                  outline: 'none',
                  fontSize: '14px'
                }}
              />
            </div>

            <button
              type="submit"
              className="copilot-btn copilot-btn-cyan"
              style={{ marginTop: '10px' }}
            >
              <KeyRound size={16} />
              <span>Verify Credentials</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
