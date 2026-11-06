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
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 'Overview' },
    { id: 'analyze', label: 'Account Inspector', icon: UserSearch, badge: 'IG/X Ready' },
    { id: 'batch', label: 'Batch CSV Upload', icon: UploadCloud, badge: 'Bulk Ingest' },
    { id: 'network', label: 'Coordinated Network', icon: Network, badge: 'NetworkX' },
    { id: 'review', label: 'Moderator Queue', icon: ClipboardCheck, badge: 'Human-in-Loop' },
    { id: 'privacy', label: 'Privacy & Ethics', icon: LockKeyhole, badge: 'Compliance' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <ShieldCheck size={28} color="#06b6d4" />
        <div>
          <div className="sidebar-brand">TrustShield AI</div>
          <div className="sidebar-badge">PS-06 Enterprise</div>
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
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{item.label}</span>
                <span style={{ 
                  fontSize: '0.65rem', 
                  color: isActive ? '#93c5fd' : '#475569',
                  background: isActive ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                  padding: '2px 5px',
                  borderRadius: 4
                }}>
                  {item.badge}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Demo Controls</span>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
            onClick={onResetDemo}
            title="Reset demonstration data"
          >
            <RefreshCw size={11} /> Reset
          </button>
        </div>
        <div style={{ color: '#cbd5e1', fontWeight: 600 }}>Human Oversight Engine</div>
        <div style={{ color: '#64748b', fontSize: '0.68rem', marginTop: 2 }}>
          Calibrated Random Forest &bull; v1.0
        </div>
      </div>
    </aside>
  );
}
