import React, { useState } from 'react';
import { analyzeSingleAccount } from '../services/api';

export default function AnalyzeAccount({ onAnalyzeSuccess }) {
  const [formData, setFormData] = useState({
    username: '@suspicious_bot',
    followers_count: 14,
    following_count: 2850,
    posts_count: 450,
    account_age_days: 20,
    has_profile_image: false
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        username: formData.username,
        followers_count: parseInt(formData.followers_count) || 0,
        following_count: parseInt(formData.following_count) || 0,
        posts_count: parseInt(formData.posts_count) || 0,
        account_age_days: parseInt(formData.account_age_days) || 30,
        has_profile_image: Boolean(formData.has_profile_image),
        has_bio: false
      };
      const res = await analyzeSingleAccount(payload);
      setResult(res);
      if (onAnalyzeSuccess) onAnalyzeSuccess();
    } catch (err) {
      alert("Error checking account: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1 className="page-title" style={{ fontSize: '1.5rem' }}>Check an Account</h1>
        <p className="page-subtitle">Enter basic numbers to get an instant risk score.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Simple Form */}
        <div className="panel" style={{ padding: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                name="username"
                className="form-input"
                value={formData.username}
                onChange={handleChange}
                placeholder="@username"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Followers</label>
                <input
                  type="number"
                  min="0"
                  name="followers_count"
                  className="form-input"
                  value={formData.followers_count}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Following</label>
                <input
                  type="number"
                  min="0"
                  name="following_count"
                  className="form-input"
                  value={formData.following_count}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Posts Count</label>
                <input
                  type="number"
                  min="0"
                  name="posts_count"
                  className="form-input"
                  value={formData.posts_count}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Age (Days)</label>
                <input
                  type="number"
                  min="1"
                  name="account_age_days"
                  className="form-input"
                  value={formData.account_age_days}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="has_profile_image"
                  checked={formData.has_profile_image}
                  onChange={handleChange}
                />
                Has Profile Picture
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Analyzing...' : 'Calculate Risk Score'}
            </button>
          </form>
        </div>

        {/* Clear, Simple Result Card */}
        <div>
          {result ? (
            <div className="panel" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Account (Masked)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{result.username_masked}</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2.2rem', fontWeight: 800, color: result.risk_score >= 65 ? '#ef4444' : result.risk_score < 35 ? '#10b981' : '#f59e0b' }}>
                    {result.risk_score.toFixed(0)}%
                  </div>
                  <span className={`badge ${result.risk_score >= 65 ? 'badge-critical' : result.risk_score < 35 ? 'badge-low' : 'badge-medium'}`}>
                    {result.risk_category} RISK
                  </span>
                </div>
              </div>

              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 12 }}>
                Why was this score given?
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {(result.indicators || []).map((ind, i) => (
                  <div key={i} style={{ background: '#111827', padding: '10px 14px', borderRadius: 8, borderLeft: `3px solid ${ind.score_delta > 0 ? '#ef4444' : '#10b981'}` }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{ind.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{ind.description}</div>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: '0.75rem', color: '#64748b', background: '#0d1527', padding: 10, borderRadius: 6 }}>
                ℹ️ <strong>Note for Mentor:</strong> A risk score is an indicator, not an automatic ban. All final decisions require human moderator approval.
              </div>
            </div>
          ) : (
            <div className="panel" style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>No account checked yet</div>
              <div style={{ fontSize: '0.82rem' }}>Fill in the numbers on the left and click Calculate Risk Score.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
