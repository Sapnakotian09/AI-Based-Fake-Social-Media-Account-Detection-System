import React from 'react';
import { 
  Users, 
  AlertTriangle, 
  ShieldAlert, 
  Network, 
  ShieldCheck, 
  ArrowUpRight,
  TrendingUp,
  BarChart2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

export default function Dashboard({ stats, onSelectAccount, setActiveTab }) {
  if (!stats) {
    return <div style={{ padding: 40, color: 'var(--text-secondary)' }}>Loading live dashboard telemetry...</div>;
  }

  const chartData = [
    { name: 'Low Risk', count: stats.risk_distribution?.LOW || 0, color: '#10b981' },
    { name: 'Medium Risk', count: stats.risk_distribution?.MEDIUM || 0, color: '#f59e0b' },
    { name: 'High Risk', count: stats.risk_distribution?.HIGH || 0, color: '#f97316' },
    { name: 'Critical Risk', count: stats.risk_distribution?.CRITICAL || 0, color: '#ef4444' }
  ];

  const getBadgeClass = (category) => {
    switch (category) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH': return 'badge-high';
      case 'MEDIUM': return 'badge-medium';
      default: return 'badge-low';
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Operational Security Dashboard</h1>
        <p className="page-subtitle">
          Real-time AI monitoring of social media profiles, risk distribution, and coordinated network clusters.
        </p>
      </div>

      {/* 1. Telemetry Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Total Accounts</span>
            <Users size={18} color="#3b82f6" />
          </div>
          <div className="metric-value">{stats.total_analyzed}</div>
          <div className="metric-sub">Analyzed via behavioral pipeline</div>
        </div>

        <div className="metric-card alert">
          <div className="metric-header">
            <span>Requiring Review</span>
            <AlertTriangle size={18} color="#ef4444" />
          </div>
          <div className="metric-value">{stats.pending_review}</div>
          <div className="metric-sub">Human moderator action needed</div>
        </div>

        <div className="metric-card warning">
          <div className="metric-header">
            <span>High Risk Accounts</span>
            <ShieldAlert size={18} color="#f97316" />
          </div>
          <div className="metric-value">{stats.high_risk_count}</div>
          <div className="metric-sub">Calibrated risk score &ge; 65%</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Suspicious Clusters</span>
            <Network size={18} color="#06b6d4" />
          </div>
          <div className="metric-value">{stats.suspicious_clusters}</div>
          <div className="metric-sub">Detected coordinated bot-farms</div>
        </div>

        <div className="metric-card success">
          <div className="metric-header">
            <span>False Positives Prevented</span>
            <ShieldCheck size={18} color="#10b981" />
          </div>
          <div className="metric-value">{stats.false_positives_prevented}</div>
          <div className="metric-sub">Protected genuine accounts</div>
        </div>
      </div>

      {/* 2. Visual Risk Spectrum Chart & Quick Launch */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24, marginBottom: 28 }}>
        <div className="panel" style={{ margin: 0 }}>
          <div className="panel-header">
            <h2 className="panel-title">
              <BarChart2 size={20} color="#3b82f6" />
              Risk Distribution Spectrum
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Calibrated Probabilities</span>
          </div>
          
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1e293b', borderRadius: 8, color: '#fff' }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel" style={{ margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-header">
              <h2 className="panel-title">
                <TrendingUp size={20} color="#06b6d4" />
                Quick Launch Actions
              </h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Investigate social media profiles across Instagram, Twitter/X, and custom CSV datasets.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="btn btn-primary" onClick={() => setActiveTab('analyze')}>
                <ArrowUpRight size={16} /> Test Account with Instagram Date Picker
              </button>
              <button className="btn btn-secondary" onClick={() => setActiveTab('batch')}>
                <ArrowUpRight size={16} /> Upload Batch CSV Dataset
              </button>
              <button className="btn btn-secondary" onClick={() => setActiveTab('network')}>
                <ArrowUpRight size={16} /> Explore Coordinated NetworkX Graph
              </button>
            </div>
          </div>

          <div className="disclaimer-banner" style={{ marginTop: 20 }}>
            <span>⚠️</span>
            <div>
              <strong>Constraint Reminder (PS-06)</strong>: Risk scores represent behavioral anomalies and are <em>not</em> legal proof of inauthenticity. All suspensions require human moderator review.
            </div>
          </div>
        </div>
      </div>

      {/* 3. Recent Activity & Moderation Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Recent Analysis Activity</h2>
          <button className="btn btn-secondary" onClick={() => setActiveTab('review')}>
            View Full Review Queue ({stats.pending_review})
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Account (Masked)</th>
              <th>Followers / Following</th>
              <th>Ratio</th>
              <th>Risk Score</th>
              <th>Verdict</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recent_activity || []).map((acc) => {
              const ratio = acc.following_count / (acc.followers_count + 1);
              return (
                <tr key={acc.account_id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{acc.username_masked}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{acc.account_id}</div>
                  </td>
                  <td>
                    <div>{acc.followers_count.toLocaleString()} / {acc.following_count.toLocaleString()}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{acc.posts_count} posts</div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: ratio > 15 ? '#ef4444' : '#94a3b8' }}>
                      {ratio.toFixed(1)}x
                    </span>
                  </td>
                  <td>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem' }}>
                      {acc.risk_score.toFixed(1)}%
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getBadgeClass(acc.risk_category)}`}>
                      {acc.risk_category}
                    </span>
                  </td>
                  <td>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 600, 
                      color: acc.review_status === 'PENDING' ? '#f59e0b' : acc.review_status === 'FALSE_POSITIVE' ? '#10b981' : '#64748b' 
                    }}>
                      {acc.review_status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                      onClick={() => onSelectAccount(acc.account_id)}
                    >
                      Inspect Case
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
