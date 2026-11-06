import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  UserSearch, 
  UploadCloud, 
  Network, 
  ClipboardCheck, 
  LockKeyhole,
  RefreshCw
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onResetDemo }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyze', label: 'Account Inspector', icon: UserSearch },
    { id: 'batch', label: 'Batch CSV Upload', icon: UploadCloud },
    { id: 'network', label: 'Coordinated Network', icon: Network },
    { id: 'review', label: 'Moderator Queue', icon: ClipboardCheck },
    { id: 'privacy', label: 'Privacy & Ethics', icon: LockKeyhole },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <ShieldCheck size={28} color="#06b6d4" />
        <div>
          <div className="sidebar-brand">TrustShield AI</div>
          <div className="sidebar-badge">PS-06 Platform</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span>Demo Data</span>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
            onClick={onResetDemo}
            title="Reset demonstration data"
          >
            <RefreshCw size={12} /> Reset
          </button>
        </div>
        <div>Human-in-the-Loop Governance</div>
        <div style={{ color: '#475569', fontSize: '0.68rem', marginTop: 4 }}>
          Calibrated Machine Learning Engine v1.0
        </div>
      </div>
    </aside>
  );
}
