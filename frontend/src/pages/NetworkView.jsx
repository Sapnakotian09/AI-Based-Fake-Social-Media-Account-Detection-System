import React, { useState, useEffect, useMemo } from 'react';
import { Network, Sliders, RefreshCw, Info, CheckCircle, AlertTriangle } from 'lucide-react';
import { fetchNetworkGraph, updateAccountReview } from '../services/api';

export default function NetworkView({ onSelectAccount }) {
  const [threshold, setThreshold] = useState(0.70);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [reviewMessage, setReviewMessage] = useState(null);

  const loadGraph = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchNetworkGraph(threshold);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load network graph data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGraph();
  }, [threshold]);

  const handleQuickReview = async (nodeId, status) => {
    try {
      await updateAccountReview(nodeId, status, `Reviewed in network console as ${status}`);
      setReviewMessage(`Account ${selectedNode?.label || nodeId} marked as ${status}!`);
      await loadGraph();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  // 2D node coordinates using circular & clustered layout
  const layoutNodes = useMemo(() => {
    if (!data || !data.nodes || data.nodes.length === 0) return [];
    
    const width = 760;
    const height = 480;
    const centerX = width / 2;
    const centerY = height / 2;
    
    const clusterGroups = {};
    data.nodes.forEach(node => {
      const c = node.cluster_id || 'Isolated';
      if (!clusterGroups[c]) clusterGroups[c] = [];
      clusterGroups[c].push(node);
    });

    const positioned = [];
    const clusterKeys = Object.keys(clusterGroups);
    const numClusters = clusterKeys.length;

    clusterKeys.forEach((cKey, cIdx) => {
      const group = clusterGroups[cKey];
      const clusterAngle = (cIdx / Math.max(numClusters, 1)) * 2 * Math.PI;
      const clusterRadius = cKey === 'Isolated' ? 0 : 160;
      const cX = centerX + Math.cos(clusterAngle) * clusterRadius;
      const cY = centerY + Math.sin(clusterAngle) * clusterRadius;

      group.forEach((node, nIdx) => {
        const subAngle = (nIdx / Math.max(group.length, 1)) * 2 * Math.PI;
        const subRadius = group.length === 1 ? 0 : 42;
        const x = cX + Math.cos(subAngle) * subRadius;
        const y = cY + Math.sin(subAngle) * subRadius;

        positioned.push({
          ...node,
          x: Math.max(35, Math.min(width - 35, x)),
          y: Math.max(35, Math.min(height - 35, y))
        });
      });
    });

    return positioned;
  }, [data]);

  const getNodeColor = (cat) => {
    switch (cat) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#f59e0b';
      default: return '#10b981';
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Coordinated Account Network</h1>
          <p className="page-subtitle">
            Graph visualization of accounts linked by high structural similarity, shared posting pacing, or template bios.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card)', padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border-color)' }}>
            <Sliders size={16} color="#06b6d4" />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Similarity Threshold:</span>
            <input
              type="range"
              min="0.50"
              max="0.95"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              style={{ width: 100, accentColor: '#3b82f6', cursor: 'pointer' }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 600 }}>
              {(threshold * 100).toFixed(0)}%
            </span>
          </div>

          <button className="btn btn-secondary" onClick={loadGraph} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(280px, 340px)', gap: 24, alignItems: 'start' }}>
        {/* Graph Canvas */}
        <div className="panel" style={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', gap: 16 }}>
              <span>Nodes: <strong>{data?.nodes?.length || 0}</strong></span>
              <span>Connections: <strong>{data?.edges?.length || 0}</strong></span>
              <span>Detected Clusters: <strong style={{ color: '#06b6d4' }}>{data?.total_clusters || 0}</strong></span>
            </div>

            <div style={{ display: 'flex', gap: 10, fontSize: '0.72rem' }}>
              <span style={{ color: '#ef4444' }}>● Critical</span>
              <span style={{ color: '#f97316' }}>● High</span>
              <span style={{ color: '#f59e0b' }}>● Medium</span>
              <span style={{ color: '#10b981' }}>● Safe</span>
            </div>
          </div>

          <div style={{ background: '#0a0e1a', borderRadius: 8, border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
            <svg width="100%" height="480" viewBox="0 0 760 480" style={{ display: 'block' }}>
              {/* Edges */}
              {layoutNodes.length > 0 && data?.edges?.map((edge, idx) => {
                const sourceNode = layoutNodes.find(n => n.id === edge.source);
                const targetNode = layoutNodes.find(n => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;

                const strokeWidth = Math.max(1, edge.similarity * 3.5);
                return (
                  <line
                    key={idx}
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke="rgba(6, 182, 212, 0.45)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={edge.similarity > 0.85 ? "none" : "3,3"}
                  >
                    <title>{`Similarity: ${(edge.similarity * 100).toFixed(0)}% - ${edge.reason}`}</title>
                  </line>
                );
              })}

              {/* Nodes */}
              {layoutNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const nodeColor = getNodeColor(node.risk_category);
                return (
                  <g 
                    key={node.id} 
                    transform={`translate(${node.x}, ${node.y})`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => { setSelectedNode(node); setReviewMessage(null); }}
                  >
                    <circle
                      r={isSelected ? 15 : 11}
                      fill={nodeColor}
                      stroke={isSelected ? '#fff' : 'rgba(255, 255, 255, 0.2)'}
                      strokeWidth={isSelected ? 3 : 1.5}
                      opacity={0.9}
                    />
                    <text
                      dy={-15}
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fontWeight="500"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
            Click on any account node to inspect coordinated cluster characteristics and metric correlations.
          </div>
        </div>

        {/* Node Inspector Panel */}
        <div>
          {selectedNode ? (
            <div className="panel">
              <div className="panel-header">
                <h3 className="panel-title" style={{ fontSize: '1rem' }}>
                  Node Details
                </h3>
                <span className={`badge badge-${selectedNode.risk_category.toLowerCase()}`}>
                  {selectedNode.risk_category}
                </span>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{selectedNode.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  ID: {selectedNode.id}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, background: 'var(--bg-secondary)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: '0.82rem' }}>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Risk Score</div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '1.1rem' }}>
                    {selectedNode.risk_score.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Assigned Group</div>
                  <div style={{ fontWeight: 600, color: '#06b6d4' }}>
                    {selectedNode.cluster_id}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Followers</div>
                  <div style={{ fontWeight: 600 }}>{selectedNode.followers.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Following</div>
                  <div style={{ fontWeight: 600 }}>{selectedNode.following.toLocaleString()}</div>
                </div>
              </div>

              {/* Quick Moderator Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ justifyContent: 'center', fontSize: '0.78rem', color: '#10b981' }}
                  onClick={() => handleQuickReview(selectedNode.id, 'FALSE_POSITIVE')}
                >
                  <CheckCircle size={14} /> Mark as Safe (False Positive)
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ justifyContent: 'center', fontSize: '0.78rem' }}
                  onClick={() => handleQuickReview(selectedNode.id, 'ESCALATED')}
                >
                  <AlertTriangle size={14} /> Escalate Coordinated Ring
                </button>
              </div>

              {reviewMessage && (
                <div style={{ fontSize: '0.75rem', color: '#10b981', textAlign: 'center', marginBottom: 10 }}>
                  ✓ {reviewMessage}
                </div>
              )}

              <button 
                className="btn btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => onSelectAccount(selectedNode.id)}
              >
                Inspect in Review Queue
              </button>
            </div>
          ) : (
            <div className="panel" style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
              <Network size={36} color="#334155" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                No Node Selected
              </div>
              <p style={{ fontSize: '0.78rem' }}>
                Select an account node on the graph canvas to inspect its community cluster and attributes.
              </p>
            </div>
          )}

          {/* Network Graph Guide */}
          <div className="panel" style={{ marginTop: 20 }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Info size={14} color="#06b6d4" /> Graph Topology Notes
            </h4>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Edges signify cosine similarity above the threshold across numerical ratios and bio embeddings. Dense cliques represent probable bot-farm clusters created simultaneously with synchronized templates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
