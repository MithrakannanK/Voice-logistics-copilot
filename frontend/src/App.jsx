import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import VoiceAssistant from './components/VoiceAssistant';
import NavigationScreen from './components/NavigationScreen';
import ParcelScanner from './components/ParcelScanner';
import DeliveryHistory from './components/DeliveryHistory';
import AnalyticsScreen from './components/AnalyticsScreen';
import AuthScreen from './components/AuthScreen';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(true);

  return (
    <div className="dashboard-layout">
      {/* Permanent Logistics Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOnline={isOnline}
        setIsOnline={setIsOnline}
      />

      {/* Screen Views */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeTab === 'dashboard' && (
          <Dashboard 
            setActiveTab={setActiveTab} 
          />
        )}
        
        {activeTab === 'copilot' && (
          <VoiceAssistant 
            onNavigate={() => setActiveTab('navigation')}
            onScan={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'navigation' && (
          <NavigationScreen 
            onCompleteStop={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'scanner' && (
          <ParcelScanner 
            onDeliveryComplete={() => setActiveTab('history')}
          />
        )}

        {activeTab === 'history' && (
          <DeliveryHistory />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsScreen />
        )}

        {activeTab === 'profile' && (
          <AuthScreen 
            isOnline={isOnline}
            setIsOnline={setIsOnline}
          />
        )}
      </div>
    </div>
  );
}

export default App;
