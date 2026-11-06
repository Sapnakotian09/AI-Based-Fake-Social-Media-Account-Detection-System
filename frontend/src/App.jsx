import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AnalyzeAccount from './pages/AnalyzeAccount';
import NetworkView from './pages/NetworkView';
import { fetchDashboardStats } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);

  const loadStats = async () => {
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      console.error("Dashboard stats error:", err);
    }
  };

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      <main className="main-content" style={{ marginLeft: 240, padding: 24 }}>
        {activeTab === 'dashboard' && (
          <Dashboard 
            stats={stats} 
            onSelectAccount={() => setActiveTab('network')}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzeAccount 
            onAnalyzeSuccess={loadStats} 
          />
        )}

        {activeTab === 'network' && (
          <NetworkView 
            onSelectAccount={() => {}} 
          />
        )}
      </main>
    </div>
  );
}
