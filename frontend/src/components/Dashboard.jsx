import React, { useState, useEffect } from 'react';
import { 
  PackageCheck, 
  Clock, 
  AlertCircle, 
  IndianRupee, 
  BatteryCharging, 
  CloudSun, 
  Navigation, 
  PhoneCall, 
  ScanLine, 
  Sparkles,
  TrendingUp,
  MapPin,
  Mic
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Dashboard({ setActiveTab }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE}/dashboard/stats`);
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      }
    };
    fetchStats();
  }, []);

  const activeOrder = stats?.active_order;

  return (
    <div className="main-content animate-fade-in">
      {/* Top Banner */}
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Driver Command Center (டிரைவர் மையம்)</h1>
          <p className="body-lg" style={{ marginTop: '4px' }}>
            Voice-First Agentic Logistics · Multilingual Indian Delivery Copilot · Real-Time Orchestration
          </p>
        </div>

        {/* Big AI Voice Copilot Activation Button */}
        <button
          onClick={() => setActiveTab('copilot')}
          className="copilot-btn copilot-btn-cyan mic-pulsing"
          style={{ padding: '14px 28px', fontSize: '15px' }}
        >
          <Mic size={22} />
          <span>Launch AI Copilot (குரல் உதவியாளர்)</span>
        </button>
      </div>

      {/* KPI Stats Grid with INR ₹ */}
      <div className="stats-grid">
        <div className="copilot-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Completed Drops (முடிந்தவை)
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-delivered)' }}>
              <PackageCheck size={20} />
            </div>
          </div>
          <div className="stat-num">{stats?.completed ?? 1}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px', fontSize: '13px', color: 'var(--status-delivered)' }}>
            <TrendingUp size={16} />
            <span>On schedule · 100% on-time</span>
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Pending Deliveries (மீதம் உள்ளவை)
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--status-pending)' }}>
              <Clock size={20} />
            </div>
          </div>
          <div className="stat-num" style={{ color: 'var(--status-pending)' }}>{stats?.pending ?? 4}</div>
          <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {stats?.total_assigned ?? 6} total assigned stops
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Failed / Retried (மறுமுயற்சி)
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-failed)' }}>
              <AlertCircle size={20} />
            </div>
          </div>
          <div className="stat-num" style={{ color: 'var(--status-failed)' }}>{stats?.failed ?? 1}</div>
          <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Auto-rescheduling to evening slot
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Today's Earnings (இன்றைய வருமானம்)
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--accent-cyan)' }}>
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="stat-num" style={{ color: 'var(--accent-cyan)' }}>
            ₹{stats?.todays_earnings ? stats.todays_earnings.toFixed(2) : '130.00'}
          </div>
          <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            ₹65 per drop rate + peak incentive
          </div>
        </div>
      </div>

      {/* Main Focus: Current Active Stop Hero Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        <div className="copilot-card copilot-card-highlight">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span className="status-pill pill-in-transit">
                <Navigation size={12} /> Active Stop in Route (அடுத்த டெலிவரி)
              </span>
              <h2 style={{ fontSize: '24px', fontWeight: 700, marginTop: '12px', color: '#FFF' }}>
                {activeOrder ? activeOrder.customer_name : 'No Pending Orders'}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', marginTop: '4px', fontSize: '15px' }}>
                <MapPin size={16} />
                <span>{activeOrder ? activeOrder.delivery_address : 'Route Complete'}</span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Estimated ETA</span>
              <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {activeOrder?.eta || '8 mins'}
              </div>
            </div>
          </div>

          {activeOrder && (
            <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(0,0,0,0.25)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Package ID / Barcode</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: '#FFF' }}>
                    {activeOrder.barcode_data}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Gate Code</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: activeOrder.gate_code ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
                    {activeOrder.gate_code || 'None required'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Delivery Instructions</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {activeOrder.delivery_notes || 'Standard porch drop'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Action Triggers */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('navigation')}
              className="copilot-btn copilot-btn-cyan"
            >
              <Navigation size={18} />
              <span>Turn-by-Turn Map</span>
            </button>

            <button
              onClick={() => setActiveTab('scanner')}
              className="copilot-btn copilot-btn-outline"
            >
              <ScanLine size={18} />
              <span>Verify Barcode</span>
            </button>

            <button
              onClick={() => setActiveTab('copilot')}
              className="copilot-btn copilot-btn-outline"
            >
              <PhoneCall size={18} />
              <span>Voice Call Customer</span>
            </button>
          </div>
        </div>

        {/* Telemetry and Vehicle Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="copilot-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#FFF', marginBottom: '16px' }}>
              Vehicle &amp; Route Diagnostics
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-delivered)' }}>
                    <BatteryCharging size={22} />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF' }}>EV Battery Pack</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Estimated range: 185 km</div>
                  </div>
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--status-delivered)' }}>
                  {stats?.vehicle_battery || '92%'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent-blue-soft)' }}>
                    <CloudSun size={22} />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF' }}>Weather &amp; Traffic</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{stats?.weather || 'Clear, 28°C'}</div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--status-delivered)' }}>Optimal</div>
              </div>
            </div>
          </div>

          <div className="copilot-card" style={{ background: 'linear-gradient(135deg, rgba(0, 102, 255, 0.1), rgba(0, 240, 255, 0.05))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={20} color="var(--accent-cyan)" />
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#FFF' }}>Multilingual Voice Pipeline</h4>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '20px' }}>
              Real-time conversational processing for தமிழ், हिन्दी, తెలుగు, മലയാളം &amp; English with Indian Rupee (₹) payout calculations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
