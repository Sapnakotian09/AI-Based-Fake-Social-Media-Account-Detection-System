import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  FileText,
  UserCheck,
  XCircle,
  Save,
  Info
} from 'lucide-react';
import { fetchAccounts, fetchAccountDetail, updateAccountReview } from '../services/api';

export default function ReviewQueue({ selectedAccountId, onClearSelectedAccount, onReviewUpdated }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  
  // Active selected detail
  const [activeDetail, setActiveDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const loadAccounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAccounts({
        review_status: statusFilter || undefined,
        risk_category: categoryFilter || undefined,
        search: search.trim() || undefined
      });
      setAccounts(data);
    } catch (err) {
      setError(err.message || 'Failed to load review queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [statusFilter, categoryFilter]);

  const loadDetail = async (accId) => {
    setDetailLoading(true);
    setSaveMessage(null);
    try {
      const res = await fetchAccountDetail(accId);
      setActiveDetail(res);
      setNotes(res.account?.moderator_notes || '');
    } catch (err) {
      setError(err.message || 'Failed to fetch account detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (selectedAccountId) {
      loadDetail(selectedAccountId);
    }
  }, [selectedAccountId]);

  const handleUpdateStatus = async (newStatus) => {
    if (!activeDetail?.account) return;
    setSavingStatus(true);
    setSaveMessage(null);
    try {
      await updateAccountReview(activeDetail.account.account_id, newStatus, notes);
      setSaveMessage(`Status successfully updated to ${newStatus}`);
      await loadAccounts();
      await loadDetail(activeDetail.account.account_id);
      if (onReviewUpdated) onReviewUpdated();
    } catch (err) {
      setError(err.message || 'Failed to update review status.');
    } finally {
      setSavingStatus(false);
    }
  };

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
        <h1 className="page-title">Moderator Review Queue</h1>
        <p className="page-subtitle">
          Human-in-the-loop decision console. Review flagged accounts, verify false positives, and log moderator notes.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="panel" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 260 }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: 360 }}>
              <Search size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search masked handle or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadAccounts()}
              />
            </div>
            <button className="btn btn-secondary" onClick={loadAccounts}>Search</button>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <select 
              className="form-select" 
              style={{ width: 170 }}
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="REVIEWED">Reviewed (Normal)</option>
              <option value="ESCALATED">Escalated</option>
              <option value="FALSE_POSITIVE">False Positive</option>
            </select>

            <select 
              className="form-select" 
              style={{ width: 150 }}
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Risk Levels</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Queue on Left, Detail Drawer on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: activeDetail ? '1fr 440px' : '1fr', gap: 24, alignItems: 'start' }}>
        {/* Account Table */}
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Metrics</th>
                <th>Risk Score</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No accounts found matching active criteria.
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => (
                  <tr key={acc.account_id} style={{ background: activeDetail?.account?.account_id === acc.account_id ? 'rgba(59, 130, 246, 0.08)' : 'transparent' }}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{acc.username_masked}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{acc.account_id}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem' }}>
                        {acc.followers_count.toLocaleString()} fol &bull; {acc.following_count.toLocaleString()} foll
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {acc.posts_count} posts &bull; {acc.account_age_days}d age
                      </div>
                    </td>
                    <td>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem' }}>
                        {acc.risk_score.toFixed(1)}%
                      </div>
                      <span className={`badge ${getBadgeClass(acc.risk_category)}`}>
                        {acc.risk_category}
                      </span>
                    </td>
                    <td>
                      <span style={{ 
                        fontSize: '0.78rem', 
                        fontWeight: 600, 
                        color: acc.review_status === 'PENDING' ? '#f59e0b' : acc.review_status === 'FALSE_POSITIVE' ? '#10b981' : acc.review_status === 'ESCALATED' ? '#ef4444' : '#64748b' 
                      }}>
                        {acc.review_status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        onClick={() => loadDetail(acc.account_id)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detailed Drawer */}
        {activeDetail && (
          <div className="panel" style={{ position: 'sticky', top: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 className="panel-title" style={{ fontSize: '1.05rem' }}>
                Account Case File
              </h2>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                onClick={() => { setActiveDetail(null); if (onClearSelectedAccount) onClearSelectedAccount(); }}
              >
                Close
              </button>
            </div>

            <div style={{ background: 'var(--bg-secondary)', padding: 14, borderRadius: 8, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                  {activeDetail.account.username_masked}
                </span>
                <span className={`badge ${getBadgeClass(activeDetail.account.risk_category)}`}>
                  {activeDetail.account.risk_score.toFixed(1)}% {activeDetail.account.risk_category}
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                ID: {activeDetail.account.account_id}
              </div>
            </div>

            {/* Contributing Indicators */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Primary Flagged Indicators:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                {(activeDetail.account.indicators || []).map((ind, i) => (
                  <div key={i} style={{ background: 'var(--bg-secondary)', padding: '8px 10px', borderRadius: 6, fontSize: '0.78rem' }}>
                    <div style={{ fontWeight: 600, color: ind.score_delta > 0 ? '#fca5a5' : '#86efac' }}>
                      {ind.title} ({ind.score_delta > 0 ? `+${ind.score_delta}` : ind.score_delta} pts)
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                      {ind.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Similar Accounts */}
            {activeDetail.similar_accounts?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Linked Similar Profiles (Cosine Match):
                </div>
                {activeDetail.similar_accounts.map((sim, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{sim.username_masked}</span>
                    <span style={{ color: '#06b6d4', fontWeight: 600 }}>{(sim.similarity_score * 100).toFixed(0)}% match</span>
                  </div>
                ))}
              </div>
            )}

            {/* Moderator Notes */}
            <div className="form-group">
              <label className="form-label">Moderator Reasoning & Notes</label>
              <textarea
                className="form-textarea"
                rows="2"
                placeholder="Log rationale for review decision..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {saveMessage && (
              <div style={{ fontSize: '0.78rem', color: '#10b981', marginBottom: 12 }}>
                ✓ {saveMessage}
              </div>
            )}

            {/* Moderator Decision Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button 
                className="btn btn-secondary" 
                style={{ justifyContent: 'center', fontSize: '0.75rem', color: '#10b981' }}
                disabled={savingStatus}
                onClick={() => handleUpdateStatus('FALSE_POSITIVE')}
              >
                <CheckCircle size={14} /> False Positive
              </button>

              <button 
                className="btn btn-secondary" 
                style={{ justifyContent: 'center', fontSize: '0.75rem' }}
                disabled={savingStatus}
                onClick={() => handleUpdateStatus('REVIEWED')}
              >
                <UserCheck size={14} /> Verified Genuine
              </button>

              <button 
                className="btn btn-danger" 
                style={{ gridColumn: 'span 2', justifyContent: 'center', fontSize: '0.75rem' }}
                disabled={savingStatus}
                onClick={() => handleUpdateStatus('ESCALATED')}
              >
                <AlertTriangle size={14} /> Escalate to Cyber Intelligence
              </button>
            </div>

            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 12, textAlign: 'center' }}>
              Human Moderator holds final operational authority. Automatic suspensions disabled.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
