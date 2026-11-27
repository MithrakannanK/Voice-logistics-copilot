import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function DeliveryHistory() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_BASE}/orders/`);
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error('Failed to load orders:', err);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchesFilter = filter === 'ALL' || o.status.toUpperCase() === filter;
    const matchesSearch = 
      o.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.delivery_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.barcode_data && o.barcode_data.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const getPill = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return <span className="status-pill pill-delivered"><CheckCircle2 size={12} /> Delivered</span>;
      case 'failed':
        return <span className="status-pill pill-failed"><XCircle size={12} /> Delivery Failed</span>;
      case 'in_transit':
        return <span className="status-pill pill-in-transit"><Clock size={12} /> In Transit</span>;
      default:
        return <span className="status-pill pill-pending"><Clock size={12} /> Pending</span>;
    }
  };

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Delivery History &amp; Audit Trail</h1>
          <p className="body-lg">Immutable Manifest Logs, Proof of Delivery &amp; Customer Interaction Records</p>
        </div>

        {/* Filter Badges */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['ALL', 'DELIVERED', 'PENDING', 'FAILED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                border: filter === f ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                background: filter === f ? 'rgba(0, 240, 255, 0.15)' : 'var(--bg-card)',
                color: filter === f ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative' }}>
        <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '14px' }} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by customer name, address, order ID, or barcode..."
          style={{
            width: '100%',
            padding: '12px 16px 12px 46px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            color: '#FFF',
            fontSize: '14px',
            outline: 'none'
          }}
        />
      </div>

      {/* Orders List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map((o) => (
            <div
              key={o.id}
              className="copilot-card"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1.5fr 1fr 1fr',
                gap: '16px',
                alignItems: 'center',
                padding: '20px 24px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#FFF' }}>{o.id}</span>
                  <span style={{ fontSize: '12px', fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>
                    {o.barcode_data}
                  </span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>
                  {o.customer_name}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {o.customer_phone}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '14px', color: '#FFF' }}>{o.delivery_address}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Gate Code: {o.gate_code || 'None'} · Notes: {o.delivery_notes || 'None'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Time Window</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFF' }}>{o.time_window || 'Standard'}</div>
                {o.proof_of_delivery && (
                  <div style={{ fontSize: '11px', color: 'var(--status-delivered)', marginTop: '4px' }}>
                    POD: {o.proof_of_delivery}
                  </div>
                )}
              </div>

              <div style={{ textAlign: 'right' }}>
                {getPill(o.status)}
              </div>
            </div>
          ))
        ) : (
          <div className="copilot-card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No delivery records matching current filter.
          </div>
        )}
      </div>
    </div>
  );
}
