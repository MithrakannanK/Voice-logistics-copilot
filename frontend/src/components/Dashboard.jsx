import React, { useEffect, useState } from 'react';
import { PackageCheck, Clock, Navigation, DollarSign, Battery, CloudRain } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [nextOrder, setNextOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await fetch('http://127.0.0.1:8000/api/v1/dashboard/stats');
        const orderRes = await fetch('http://127.0.0.1:8000/api/v1/orders/next');
        
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
        
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          if (orderData.id) {
            setNextOrder(orderData);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) return <div className="main-content"><h2>Loading Dashboard...</h2></div>;

  return (
    <div className="main-content animate-enter">
      <div className="top-bar">
        <div>
          <h1 className="headline-md">Welcome back, Driver!</h1>
          <p className="body-lg" style={{ marginTop: '8px' }}>Here's your summary for today.</p>
        </div>
        <button className="m3-btn m3-btn-primary" style={{ gap: '12px' }}>
          <Navigation size={20} />
          <span>Start Navigation Mode</span>
        </button>
      </div>

      <div className="grid-auto">
        <div className="m3-card">
          <div className="label-md" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PackageCheck size={16} color="var(--md-sys-color-primary)" />
            Completed Deliveries
          </div>
          <div className="stat-value">{stats?.completed || 0}</div>
        </div>
        
        <div className="m3-card">
          <div className="label-md" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} color="#d97706" />
            Pending Deliveries
          </div>
          <div className="stat-value" style={{ color: '#d97706' }}>{stats?.pending || 0}</div>
        </div>

        <div className="m3-card">
          <div className="label-md" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign size={16} color="#059669" />
            Today's Earnings
          </div>
          <div className="stat-value" style={{ color: '#059669' }}>${stats?.todays_earnings || '0.00'}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
        <div className="m3-card m3-card-filled">
          <h2 className="title-lg">Next Order</h2>
          {nextOrder ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div>
                <div className="label-md" style={{ color: 'var(--md-sys-color-on-primary-container)', opacity: 0.8 }}>Customer</div>
                <div className="title-lg" style={{ marginTop: '4px' }}>{nextOrder.customer_name} ({nextOrder.customer_phone})</div>
              </div>
              <div>
                <div className="label-md" style={{ color: 'var(--md-sys-color-on-primary-container)', opacity: 0.8 }}>Address</div>
                <div className="body-lg" style={{ marginTop: '4px', color: 'inherit' }}>{nextOrder.delivery_address}</div>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                <button className="m3-btn" style={{ backgroundColor: 'var(--md-sys-color-on-primary-container)', color: 'var(--md-sys-color-primary-container)' }}>
                  View Map
                </button>
                <button className="m3-btn" style={{ backgroundColor: 'transparent', border: '1px solid currentColor' }}>
                  Call Customer
                </button>
              </div>
            </div>
          ) : (
            <p className="body-lg" style={{ marginTop: '16px', color: 'inherit' }}>No pending orders right now.</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="m3-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Battery size={24} color="#059669" />
              <span className="title-lg">Vehicle Battery</span>
            </div>
            <span className="title-lg" style={{ fontWeight: 700 }}>{stats?.battery_level || '100%'}</span>
          </div>
          
          <div className="m3-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CloudRain size={24} color="var(--md-sys-color-primary)" />
              <span className="title-lg">Weather</span>
            </div>
            <span className="title-lg" style={{ fontWeight: 700 }}>{stats?.weather || 'Clear'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
