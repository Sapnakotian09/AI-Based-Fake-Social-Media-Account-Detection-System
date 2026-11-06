import React from 'react';
import { LayoutDashboard, UserCheck, Network } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard, desc: 'Overview & Accounts' },
    { id: 'analyze', label: '2. Check Account', icon: UserCheck, desc: 'Score & Explanation' },
    { id: 'network', label: '3. Bot Network & Review', icon: Network, desc: 'Visual Graph & Review' }
  ];

  return (
    <aside className="sidebar" style={{ width: 240 }}>
      <div className="sidebar-header" style={{ padding: '20px 16px' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#38bdf8' }}>
          🛡️ TrustShield
        </div>
      </div>

      <nav className="sidebar-nav" style={{ padding: '16px 10px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              style={{ padding: '12px 14px', borderRadius: 8, marginBottom: 6 }}
            >
              <Icon size={18} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.label}</div>
                <div style={{ fontSize: '0.7rem', color: isActive ? '#93c5fd' : '#64748b' }}>{item.desc}</div>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ padding: 16, fontSize: '0.75rem', color: '#64748b' }}>
        <div><strong>PS-06 System</strong></div>
        <div style={{ marginTop: 4 }}>Human Moderator in Control</div>
      </div>
    </aside>
  );
}
