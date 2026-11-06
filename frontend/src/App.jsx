import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AnalyzeAccount from './pages/AnalyzeAccount';
import BatchUpload from './pages/BatchUpload';
import NetworkView from './pages/NetworkView';
import ReviewQueue from './pages/ReviewQueue';
import PrivacyEthics from './pages/PrivacyEthics';
import { fetchDashboardStats, resetDemoData } from './services/api';
import { Activity, ShieldCheck, CheckCircle2 } from 'lucide-react';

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

      <div style={{ marginLeft: 260, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top Operational Status Bar */}
        <header style={{ 
          background: 'rgba(17, 24, 39, 0.8)', 
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-color)', 
          padding: '10px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.8rem',
          position: 'sticky',
          top: 0,
          zIndex: 40
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10b981', fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
              Model Operational
            </span>
            <span style={{ color: 'var(--text-muted)' }}>&bull;</span>
            <span style={{ color: 'var(--text-secondary)' }}>
              FPR Target: <strong style={{ color: '#38bdf8' }}>&le; 1.20%</strong>
            </span>
            <span style={{ color: 'var(--text-muted)' }}>&bull;</span>
            <span style={{ color: 'var(--text-secondary)' }}>
              Calibrated Threshold: <strong style={{ color: '#38bdf8' }}>0.58</strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="badge badge-low" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={12} /> PS-06 Compliant
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              Pending Queue: <strong style={{ color: '#f59e0b' }}>{stats?.pending_review || 0}</strong>
            </span>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="main-content" style={{ marginLeft: 0, padding: '28px 32px' }}>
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
    </div>
  );
}
