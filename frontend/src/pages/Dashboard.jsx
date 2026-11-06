import React from 'react';
import { Users, ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function Dashboard({ stats, onSelectAccount, setActiveTab }) {
  if (!stats) {
    return <div style={{ padding: 40, color: '#94a3b8' }}>Loading accounts...</div>;
  }

  const safeCount = stats.risk_distribution?.LOW || 0;
  const highRiskCount = (stats.risk_distribution?.HIGH || 0) + (stats.risk_distribution?.CRITICAL || 0);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1 className="page-title" style={{ fontSize: '1.5rem' }}>System Overview</h1>
        <p className="page-subtitle">Simple overview of accounts analyzed and flagged.</p>
      </div>

      {/* 4 Simple Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="metric-card" style={{ padding: 16 }}>
          <div className="metric-header">
            <span>Total Checked</span>
            <Users size={18} color="#3b82f6" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{stats.total_analyzed}</div>
        </div>

        <div className="metric-card success" style={{ padding: 16 }}>
          <div className="metric-header">
            <span>Safe Accounts</span>
            <ShieldCheck size={18} color="#10b981" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{safeCount}</div>
        </div>

        <div className="metric-card alert" style={{ padding: 16 }}>
          <div className="metric-header">
            <span>High Risk Accounts</span>
            <ShieldAlert size={18} color="#ef4444" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{highRiskCount}</div>
        </div>

        <div className="metric-card warning" style={{ padding: 16 }}>
          <div className="metric-header">
            <span>Needs Review</span>
            <AlertTriangle size={18} color="#f59e0b" />
          </div>
          <div className="metric-value" style={{ fontSize: '1.8rem' }}>{stats.pending_review}</div>
        </div>
      </div>

      {/* Simple Accounts Table */}
      <div className="panel" style={{ padding: 16 }}>
        <div className="panel-header" style={{ marginBottom: 12 }}>
          <h2 className="panel-title" style={{ fontSize: '1rem' }}>Accounts List</h2>
          <button className="btn btn-primary" onClick={() => setActiveTab('analyze')} style={{ fontSize: '0.8rem', padding: '6px 12px' }}>
            + Test New Account
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Account (Masked)</th>
              <th>Followers / Following</th>
              <th>Risk Score</th>
              <th>Verdict</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recent_activity || []).map((acc) => {
              const isHigh = acc.risk_score >= 65;
              const isSafe = acc.risk_score < 35;
              return (
                <tr key={acc.account_id}>
                  <td style={{ fontWeight: 600 }}>{acc.username_masked}</td>
                  <td>{acc.followers_count.toLocaleString()} fol &bull; {acc.following_count.toLocaleString()} foll</td>
                  <td>
                    <span style={{ 
                      fontWeight: 700, 
                      color: isHigh ? '#ef4444' : isSafe ? '#10b981' : '#f59e0b' 
                    }}>
                      {acc.risk_score.toFixed(0)}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${isHigh ? 'badge-critical' : isSafe ? 'badge-low' : 'badge-medium'}`}>
                      {isHigh ? 'High Risk' : isSafe ? 'Safe' : 'Review'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      onClick={() => onSelectAccount(acc.account_id)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
