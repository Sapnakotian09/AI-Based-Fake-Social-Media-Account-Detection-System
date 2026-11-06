import React, { useState, useEffect } from 'react';
import { Network, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { fetchNetworkGraph, fetchAccounts, updateAccountReview } from '../services/api';

export default function NetworkView({ onSelectAccount }) {
  const [network, setNetwork] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const net = await fetchNetworkGraph(0.70);
      setNetwork(net);
      const accs = await fetchAccounts({ limit: 10 });
      setAccounts(accs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickReview = async (accountId, status) => {
    try {
      await updateAccountReview(accountId, status, `Reviewed in quick console as ${status}`);
      await loadData();
      alert(`Account marked as ${status === 'FALSE_POSITIVE' ? 'Safe (False Positive)' : 'Reviewed'}!`);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  // Fixed positions for clean, simple visualization
  const samplePositions = [
    { x: 120, y: 100 }, { x: 180, y: 150 }, { x: 100, y: 190 }, // Cluster 1 (Bots)
    { x: 420, y: 90 }, { x: 480, y: 130 },                        // Cluster 2 (Spam)
    { x: 280, y: 220 }, { x: 340, y: 200 },                       // Borderline
    { x: 250, y: 70 }, { x: 380, y: 240 }                         // Safe
  ];

  const nodes = (network?.nodes || []).slice(0, 9).map((node, i) => ({
    ...node,
    x: samplePositions[i]?.x || 200,
    y: samplePositions[i]?.y || 150
  }));

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1 className="page-title" style={{ fontSize: '1.5rem' }}>Bot Network & Review Console</h1>
        <p className="page-subtitle">See connected bot clusters and make the final human moderation decision.</p>
      </div>

      {/* 1. Visual Network Box */}
      <div className="panel" style={{ padding: 16, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.95rem' }}>
            <Network size={18} color="#38bdf8" /> Connected Bot Clusters
          </div>
          <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
            <span style={{ color: '#ef4444' }}>● High Risk Cluster</span>
            <span style={{ color: '#10b981' }}>● Safe / Organic</span>
          </div>
        </div>

        {/* SVG Network Canvas */}
        <div style={{ background: '#0a0e1a', borderRadius: 8, border: '1px solid #1e293b', position: 'relative' }}>
          <svg width="100%" height="280" viewBox="0 0 600 280">
            {/* Draw sample edges */}
            <line x1="120" y1="100" x2="180" y2="150" stroke="#ef4444" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="180" y1="150" x2="100" y2="190" stroke="#ef4444" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="420" y1="90" x2="480" y2="130" stroke="#f97316" strokeWidth="2" strokeDasharray="3,3" />

            {/* Draw nodes */}
            {nodes.map((node) => {
              const isHigh = node.risk_score >= 65;
              const isSafe = node.risk_score < 35;
              const isSelected = selectedNode?.id === node.id;
              return (
                <g 
                  key={node.id} 
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedNode(node)}
                >
                  <circle
                    r={isSelected ? 16 : 12}
                    fill={isHigh ? '#ef4444' : isSafe ? '#10b981' : '#f59e0b'}
                    stroke={isSelected ? '#fff' : 'rgba(255,255,255,0.2)'}
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                  <text dy={-15} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 8, textAlign: 'center' }}>
          Lines indicate high similarity (shared bio keywords, identical ratios, or coordinated creation times).
        </div>
      </div>

      {/* 2. Simple Moderator Action Queue */}
      <div className="panel" style={{ padding: 16 }}>
        <h2 className="panel-title" style={{ fontSize: '1rem', marginBottom: 12 }}>
          Human Moderator Review Queue (No Auto-Bans)
        </h2>

        <table className="data-table">
          <thead>
            <tr>
              <th>Account (Masked)</th>
              <th>Risk Score</th>
              <th>Status</th>
              <th>Moderator Choice</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc) => {
              const isHigh = acc.risk_score >= 65;
              return (
                <tr key={acc.account_id}>
                  <td style={{ fontWeight: 600 }}>{acc.username_masked}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: isHigh ? '#ef4444' : '#10b981' }}>
                      {acc.risk_score.toFixed(0)}%
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.75rem', color: acc.review_status === 'PENDING' ? '#f59e0b' : '#10b981' }}>
                      {acc.review_status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '4px 10px', fontSize: '0.72rem', color: '#10b981' }}
                        onClick={() => handleQuickReview(acc.account_id, 'FALSE_POSITIVE')}
                      >
                        ✓ Mark Safe
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '4px 10px', fontSize: '0.72rem', color: '#ef4444' }}
                        onClick={() => handleQuickReview(acc.account_id, 'ESCALATED')}
                      >
                        ⚠️ Confirm Fake
                      </button>
                    </div>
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
