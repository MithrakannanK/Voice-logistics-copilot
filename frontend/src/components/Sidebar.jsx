import React from 'react';
import { Home, Package, Clock, BarChart2, Settings, Mic } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'orders', label: 'Today\'s Deliveries', icon: Package },
    { id: 'history', label: 'Delivery History', icon: Clock },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'assistant', label: 'Voice Assistant', icon: Mic },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar animate-enter">
      <div className="sidebar-header">
        <Package size={32} color="var(--md-sys-color-primary)" />
        <h1 className="title-lg">DeliveryPilot</h1>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <div 
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={24} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
