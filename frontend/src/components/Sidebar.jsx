import React from 'react';
import { 
  Home, 
  Mic, 
  Navigation, 
  ScanLine, 
  Clock, 
  BarChart3, 
  User, 
  Radio, 
  Power
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isOnline, setIsOnline }) {
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: Home },
    { id: 'copilot', label: 'AI Voice Copilot', icon: Mic, highlight: true },
    { id: 'navigation', label: 'Smart Navigation', icon: Navigation },
    { id: 'scanner', label: 'Parcel Scanner', icon: ScanLine },
    { id: 'history', label: 'Delivery History', icon: Clock },
    { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'profile', label: 'Driver Profile', icon: User },
  ];

  return (
    <aside style={{
      width: '300px',
      backgroundColor: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-subtle)',
      padding: '28px 20px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      zIndex: 10,
      flexShrink: 0
    }}>
      <div>
        {/* Brand Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          paddingBottom: '24px',
          marginBottom: '20px',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-cyan) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px var(--accent-cyan-glow)'
          }}>
            <Radio size={24} color="#070B14" strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.3px', color: '#FFF' }}>
              DELIVERY<span style={{ color: 'var(--accent-cyan)' }}>COPILOT</span>
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Agentic Logistics AI
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 18px',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)',
                  backgroundColor: isActive 
                    ? 'rgba(0, 102, 255, 0.16)' 
                    : item.highlight 
                      ? 'rgba(0, 240, 255, 0.04)' 
                      : 'transparent',
                  color: isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
                  border: isActive 
                    ? '1px solid rgba(0, 240, 255, 0.35)' 
                    : '1px solid transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <Icon size={20} color={isActive ? 'var(--accent-cyan)' : item.highlight ? 'var(--accent-blue-soft)' : 'var(--text-secondary)'} />
                  <span>{item.label}</span>
                </div>
                {item.highlight && (
                  <span style={{
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '100px',
                    background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))',
                    color: '#070B14',
                    fontWeight: 700
                  }}>
                    LIVE
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Driver Status Card */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: isOnline ? 'var(--status-delivered)' : 'var(--text-muted)',
              boxShadow: isOnline ? '0 0 10px var(--status-delivered)' : 'none'
            }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#FFF' }}>
              {isOnline ? 'Online & Dispatched' : 'Offline / On Break'}
            </span>
          </div>
          <button
            onClick={() => setIsOnline(!isOnline)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isOnline ? 'var(--status-delivered)' : 'var(--text-muted)'
            }}
            title="Toggle Status"
          >
            <Power size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'rgba(56, 189, 248, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid var(--border-subtle)',
            color: 'var(--accent-cyan)',
            fontWeight: 700,
            fontSize: '13px'
          }}>
            AM
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF' }}>Alex Mercer</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Rivian EDV-700 · ID: DRV-001</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
