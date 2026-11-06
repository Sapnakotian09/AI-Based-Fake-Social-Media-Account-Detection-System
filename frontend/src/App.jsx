import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AnalyzeAccount from './pages/AnalyzeAccount';
import BatchUpload from './pages/BatchUpload';
import NetworkView from './pages/NetworkView';
import ReviewQueue from './pages/ReviewQueue';
import PrivacyEthics from './pages/PrivacyEthics';
import { fetchDashboardStats, resetDemoData } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [selectedAccountId, setSelectedAccountId] = useState(null);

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
    const interval = setInterval(loadStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectAccountFromAnywhere = (accountId) => {
    setSelectedAccountId(accountId);
    setActiveTab('review');
  };

  const handleResetDemo = async () => {
    if (window.confirm("Reset demonstration data to standard baseline?")) {
      try {
        await resetDemoData();
        await loadStats();
        alert("Demonstration profiles reset successfully.");
      } catch (err) {
        alert("Error resetting demo data: " + err.message);
      }
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onResetDemo={handleResetDemo}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard 
            stats={stats} 
            onSelectAccount={handleSelectAccountFromAnywhere}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzeAccount 
            onAnalyzeSuccess={loadStats} 
          />
        )}

        {activeTab === 'batch' && (
          <BatchUpload 
            onUploadSuccess={loadStats} 
          />
        )}

        {activeTab === 'network' && (
          <NetworkView 
            onSelectAccount={handleSelectAccountFromAnywhere} 
          />
        )}

        {activeTab === 'review' && (
          <ReviewQueue 
            selectedAccountId={selectedAccountId}
            onClearSelectedAccount={() => setSelectedAccountId(null)}
            onReviewUpdated={loadStats}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyEthics />
        )}
      </main>
    </div>
  );
}
