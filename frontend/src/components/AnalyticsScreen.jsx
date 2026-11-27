import React, { useState, useEffect } from 'react';
import { 
  Leaf, 
  AlertTriangle,
  Award
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`${API_BASE}/analytics/summary`);
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      }
    };
    fetchAnalytics();
  }, []);

  const kpis = analytics?.kpis || {
    total_deliveries: 6,
    completed: 2,
    pending: 3,
    failed: 1,
    success_rate: '94.8%',
    avg_delivery_time_mins: 14.2,
    route_efficiency_score: '96.2 / 100',
    total_earnings: '$37.00',
    miles_driven: 24.5
  };

  const weeklyData = analytics?.weekly_breakdown || [
    { day: 'Mon', completed: 28, failed: 1, efficiency: '96%' },
    { day: 'Tue', completed: 34, failed: 2, efficiency: '94%' },
    { day: 'Wed', completed: 31, failed: 0, efficiency: '100%' },
    { day: 'Thu', completed: 29, failed: 1, efficiency: '97%' },
    { day: 'Fri', completed: 38, failed: 2, efficiency: '95%' },
    { day: 'Sat', completed: 42, failed: 1, efficiency: '98%' },
    { day: 'Today', completed: 2, failed: 1, efficiency: '95%' }
  ];

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Performance &amp; Efficiency Analytics</h1>
          <p className="body-lg">Route Optimization Accuracy, Success Rates &amp; Eco-Logistics Metrics</p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          padding: '8px 18px',
          borderRadius: 'var(--radius-full)',
          color: 'var(--status-delivered)',
          fontWeight: 700,
          fontSize: '13px'
        }}>
          <Award size={18} />
          <span>Top 5% Driver Efficiency Rating</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="stats-grid">
        <div className="copilot-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            Success Rate
          </div>
          <div className="stat-num" style={{ color: 'var(--status-delivered)' }}>
            {kpis.success_rate}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            Target: &gt;92% (Exceeded)
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            Average Drop Time
          </div>
          <div className="stat-num" style={{ color: 'var(--accent-cyan)' }}>
            {kpis.avg_delivery_time_mins} <span style={{ fontSize: '20px' }}>mins</span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            -3.4 mins faster than dispatch benchmark
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            Route Efficiency
          </div>
          <div className="stat-num" style={{ color: 'var(--accent-blue-soft)' }}>
            {kpis.route_efficiency_score}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            Calculated via TSP + Traffic Bypass
          </div>
        </div>

        <div className="copilot-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            Cumulative Earnings
          </div>
          <div className="stat-num" style={{ color: '#FFF' }}>
            {kpis.total_earnings}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--status-delivered)', marginTop: '8px' }}>
            Includes speed incentive bonus
          </div>
        </div>
      </div>

      {/* Weekly Breakdown Chart + Diagnostics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        
        {/* Weekly Delivery Volume Bar Chart */}
        <div className="copilot-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFF', marginBottom: '20px' }}>
            Weekly Delivery Volume &amp; Accuracy
          </h3>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '220px', padding: '10px 0' }}>
            {weeklyData.map((d, i) => {
              const maxVol = 45;
              const heightPct = Math.min((d.completed / maxVol) * 100, 100);
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', flex: 1 }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{d.completed}</span>
                  <div style={{
                    width: '32px',
                    height: `${heightPct}%`,
                    background: i === weeklyData.length - 1 
                      ? 'linear-gradient(180deg, var(--accent-cyan) 0%, var(--accent-blue) 100%)' 
                      : 'rgba(0, 102, 255, 0.4)',
                    borderRadius: '8px 8px 0 0',
                    border: '1px solid var(--border-subtle)',
                    transition: 'var(--transition-smooth)'
                  }} />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: i === weeklyData.length - 1 ? 'var(--accent-cyan)' : '#FFF' }}>
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Failure & Delay Diagnostics */}
        <div className="copilot-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFF', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} color="var(--status-failed)" />
            <span>Root-Cause Diagnostics</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: '#FFF' }}>
                <span>Access Code / Gate Failure</span>
                <span style={{ color: 'var(--status-failed)' }}>50% (1 order)</span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Auto-mitigation: Sent SMS to resident &amp; prompted callbox fallback.
              </p>
            </div>

            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: '#FFF' }}>
                <span>Customer Unanswered Call</span>
                <span style={{ color: 'var(--status-failed)' }}>50% (1 order)</span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Auto-mitigation: Shifted stop to end of route for 2nd delivery window attempt.
              </p>
            </div>

            {/* Eco Metrics Card */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              marginTop: '10px'
            }}>
              <Leaf size={24} color="var(--status-delivered)" />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFF' }}>Eco-Fleet Telemetry</div>
                <div style={{ fontSize: '12px', color: 'var(--status-delivered)' }}>
                  14.8 kWh saved · 9.4 kg CO2 avoided today
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
