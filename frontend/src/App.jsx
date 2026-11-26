import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import VoiceAssistant from './components/VoiceAssistant';
import { Moon, Sun } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ 
          height: '64px', 
          borderBottom: '1px solid var(--md-sys-color-surface-variant)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          padding: '0 32px',
          backgroundColor: 'var(--md-sys-color-surface)'
        }}>
          <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
          </button>
        </header>

        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'assistant' && <VoiceAssistant />}
        {activeTab !== 'dashboard' && activeTab !== 'assistant' && (
          <div className="main-content animate-enter">
            <h1 className="headline-md">Coming Soon</h1>
            <p className="body-lg">The {activeTab} view is currently under construction.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
