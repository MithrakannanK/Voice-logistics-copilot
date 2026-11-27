import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  Compass, 
  AlertTriangle, 
  RotateCw, 
  Mic, 
  Gauge
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function NavigationScreen() {
  const [navData, setNavData] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isRerouting, setIsRerouting] = useState(false);
  const [trafficAlert, setTrafficAlert] = useState(null);
  const [speed] = useState(38); // Simulated driving speed
  const [inNavQuestion, setInNavQuestion] = useState('');
  const [inNavAnswer, setInNavAnswer] = useState('');

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        const res = await fetch(`${API_BASE}/navigation/route`);
        if (res.ok) {
          const data = await res.json();
          setNavData(data);
        }
      } catch (err) {
        console.error('Failed to load navigation route:', err);
      }
    };
    fetchRoute();
  }, []);

  const handleReroute = async () => {
    setIsRerouting(true);
    try {
      const res = await fetch(`${API_BASE}/navigation/reroute`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTrafficAlert({
          title: 'Route Optimized via Elmwood Parkway',
          detail: 'Bypassed Main St congestion · Saved 7 minutes',
          newEta: data.new_eta
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRerouting(false);
    }
  };

  const handleVoiceQuery = async (e) => {
    e.preventDefault();
    if (!inNavQuestion.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/voice/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcription: inNavQuestion,
          driver_id: 'DRV-001',
          driver_speed: speed
        })
      });
      const data = await res.json();
      setInNavAnswer(data.reply_text);
      setInNavQuestion('');
    } catch {
      setInNavAnswer('Unable to process voice query right now.');
    }
  };

  const order = navData?.order;
  const steps = navData?.turn_by_turn || [
    { instruction: 'Head north on Capitol Ave toward Washington St', distance: '350 m', eta: '1 min' },
    { instruction: 'Turn right onto Grand Ave', distance: '800 m', eta: '3 mins' },
    { instruction: 'Keep left at fork toward Main St', distance: '1.2 km', eta: '4 mins' },
    { instruction: 'Arrive at destination: 123 Main St', distance: '100 m', eta: '1 min' }
  ];

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top HUD */}
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Conversational Smart Navigation</h1>
          <p className="body-lg">Real-Time Route Telemetry with In-Transit Voice Copilot</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Speed Indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-card)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)'
          }}>
            <Gauge size={18} color="var(--accent-cyan)" />
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFF' }}>{speed} km/h</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>(Speed Limit: 45)</span>
          </div>

          <button
            onClick={handleReroute}
            disabled={isRerouting}
            className="copilot-btn copilot-btn-outline"
            style={{ padding: '8px 16px' }}
          >
            <RotateCw size={16} />
            <span>{isRerouting ? 'Recalculating...' : 'Optimize / Reroute'}</span>
          </button>
        </div>
      </div>

      {/* Traffic Alert Banner if present */}
      {trafficAlert && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(0, 240, 255, 0.1)',
          border: '1px solid var(--border-glow)',
          color: '#FFF'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={20} color="var(--accent-cyan)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>{trafficAlert.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{trafficAlert.detail}</div>
            </div>
          </div>
          <span className="status-pill pill-delivered">ETA: {trafficAlert.newEta}</span>
        </div>
      )}

      {/* Map + Guidance Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', flex: 1, minHeight: '520px' }}>
        
        {/* Interactive Tactical Map Container */}
        <div className="copilot-card" style={{
          padding: '0',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#080E1C'
        }}>
          {/* Simulated Dark Navy Vector Map UI */}
          <svg style={{ width: '100%', height: '100%', minHeight: '440px' }} viewBox="0 0 800 500">
            {/* City Grid Lines */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(56, 189, 248, 0.05)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* City Road Network */}
            <path d="M 50 120 L 750 120" stroke="#131D33" strokeWidth="14" fill="none" />
            <path d="M 50 280 L 750 280" stroke="#131D33" strokeWidth="18" fill="none" />
            <path d="M 50 420 L 750 420" stroke="#131D33" strokeWidth="12" fill="none" />
            <path d="M 220 30 L 220 480" stroke="#131D33" strokeWidth="16" fill="none" />
            <path d="M 480 30 L 480 480" stroke="#131D33" strokeWidth="20" fill="none" />

            {/* Active Route Polyline (Cyan Glow) */}
            <path 
              d="M 120 280 Q 220 280 220 180 T 480 120 T 640 280" 
              stroke="var(--accent-cyan)" 
              strokeWidth="6" 
              fill="none" 
              strokeLinecap="round"
              filter="drop-shadow(0 0 10px rgba(0, 240, 255, 0.7))"
            />

            {/* Vehicle Icon Marker (Driver) */}
            <circle cx="220" cy="180" r="14" fill="var(--accent-blue)" stroke="#FFF" strokeWidth="3" />
            <circle cx="220" cy="180" r="26" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" opacity="0.6" className="mic-pulsing" />

            {/* Customer Destination Pin */}
            <circle cx="640" cy="280" r="14" fill="var(--status-delivered)" stroke="#FFF" strokeWidth="3" />
            <text x="640" y="320" fill="#FFF" fontSize="13" fontWeight="700" textAnchor="middle">
              {order ? order.customer_name : 'Destination'}
            </text>
          </svg>

          {/* Floating Live Turn-by-Turn HUD Banner */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            background: 'rgba(14, 21, 38, 0.92)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-glow)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'var(--accent-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF'
              }}>
                <Navigation size={26} />
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#FFF' }}>
                  {steps[currentStepIndex]?.instruction}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  In {steps[currentStepIndex]?.distance} · Next: Keep left at fork
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {order?.eta || '8 mins'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>2.4 km left</div>
            </div>
          </div>
        </div>

        {/* Right Side: Step-by-Step + In-Navigation Conversational Q&A */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Turn-by-Turn Steps List */}
          <div className="copilot-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#FFF', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={18} color="var(--accent-cyan)" />
              <span>Route Sequence</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {steps.map((st, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentStepIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: idx === currentStepIndex ? 'rgba(0, 102, 255, 0.15)' : 'var(--bg-surface)',
                    border: idx === currentStepIndex ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: idx === currentStepIndex ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                    color: idx === currentStepIndex ? '#070B14' : 'var(--text-secondary)',
                    fontWeight: 700,
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: idx === currentStepIndex ? 700 : 500, color: '#FFF' }}>
                      {st.instruction}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{st.distance} · {st.eta}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* In-Nav Conversational Copilot Query Box */}
          <div className="copilot-card copilot-card-highlight">
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#FFF', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mic size={16} color="var(--accent-cyan)" />
              <span>Ask Copilot While Navigating</span>
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Ask about gate codes, delivery notes, or traffic without leaving this screen.
            </p>

            {inNavAnswer && (
              <div style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(0,0,0,0.3)',
                color: 'var(--accent-cyan)',
                fontSize: '13px',
                marginBottom: '10px',
                lineHeight: '18px'
              }}>
                💬 {inNavAnswer}
              </div>
            )}

            <form onSubmit={handleVoiceQuery} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={inNavQuestion}
                onChange={(e) => setInNavQuestion(e.target.value)}
                placeholder="e.g. What is the gate code for this stop?"
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: '#FFF',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <button type="submit" className="copilot-btn copilot-btn-cyan" style={{ padding: '8px 14px', fontSize: '12px' }}>
                Ask
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
