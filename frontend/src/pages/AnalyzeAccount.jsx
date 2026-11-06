import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  Search, 
  Info,
  Lock,
  ArrowRight
} from 'lucide-react';
import { analyzeSingleAccount } from '../services/api';

export default function AnalyzeAccount({ onAnalyzeSuccess }) {
  const [formData, setFormData] = useState({
    username: '',
    followers_count: 15,
    following_count: 2450,
    posts_count: 420,
    favourites_count: 5,
    listed_count: 0,
    account_age_days: 25,
    has_profile_image: false,
    has_bio: false,
    has_url: true,
    is_verified: false,
    posting_frequency_per_day: '',
    bio_text: 'Get unlimited crypto rewards now! Click the link below. Daily giveaways.'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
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
    setError(null);
    setResult(null);

    try {
      const payload = {
        username: formData.username.trim() || undefined,
        followers_count: parseInt(formData.followers_count) || 0,
        following_count: parseInt(formData.following_count) || 0,
        posts_count: parseInt(formData.posts_count) || 0,
        favourites_count: parseInt(formData.favourites_count) || 0,
        listed_count: parseInt(formData.listed_count) || 0,
        account_age_days: parseInt(formData.account_age_days) || 30,
        has_profile_image: Boolean(formData.has_profile_image),
        has_bio: Boolean(formData.has_bio),
        has_url: Boolean(formData.has_url),
        is_verified: Boolean(formData.is_verified),
        posting_frequency_per_day: formData.posting_frequency_per_day ? parseFloat(formData.posting_frequency_per_day) : undefined,
        bio_text: formData.bio_text.trim() || undefined
      };

      const res = await analyzeSingleAccount(payload);
      setResult(res);
      if (onAnalyzeSuccess) onAnalyzeSuccess();
    } catch (err) {
      setError(err.message || 'Analysis failed. Check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score < 35) return '#10b981';
    if (score < 65) return '#f59e0b';
    if (score < 85) return '#f97316';
    return '#ef4444';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Account Profile Inspector</h1>
        <p className="page-subtitle">
          Input permitted profile attributes to evaluate behavioral anomalies with calibrated machine learning.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 460px) 1fr', gap: 28, alignItems: 'start' }}>
        {/* Input Form */}
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Search size={18} color="#3b82f6" /> Profile Parameters
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Username / Handle</span>
                <span style={{ fontSize: '0.72rem', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Lock size={12} /> Auto-Masked for PII
                </span>
              </label>
              <input
                type="text"
                name="username"
                className="form-input"
                placeholder="e.g. @sample_user_22"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Followers Count</label>
                <input
                  type="number"
                  min="0"
                  required
                  name="followers_count"
                  className="form-input"
                  value={formData.followers_count}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Following Count</label>
                <input
                  type="number"
                  min="0"
                  required
                  name="following_count"
                  className="form-input"
                  value={formData.following_count}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Total Posts</label>
                <input
                  type="number"
                  min="0"
                  required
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
                  required
                  name="account_age_days"
                  className="form-input"
                  value={formData.account_age_days}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Favourites/Likes</label>
                <input
                  type="number"
                  min="0"
                  name="favourites_count"
                  className="form-input"
                  value={formData.favourites_count}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Listed Count</label>
                <input
                  type="number"
                  min="0"
                  name="listed_count"
                  className="form-input"
                  value={formData.listed_count}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Custom Posting Frequency (Optional)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                name="posting_frequency_per_day"
                className="form-input"
                placeholder="Leave blank to auto-calculate from age"
                value={formData.posting_frequency_per_day}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio Description (For similarity analysis)</label>
              <textarea
                name="bio_text"
                className="form-textarea"
                rows="2"
                placeholder="Enter profile description..."
                value={formData.bio_text}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="has_profile_image"
                  checked={formData.has_profile_image}
                  onChange={handleChange}
                />
                Custom Avatar Uploaded
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="has_bio"
                  checked={formData.has_bio}
                  onChange={handleChange}
                />
                Bio Populated
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="has_url"
                  checked={formData.has_url}
                  onChange={handleChange}
                />
                External URL Present
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="is_verified"
                  checked={formData.is_verified}
                  onChange={handleChange}
                />
                Platform Verified Check
              </label>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', borderRadius: 8, color: '#fca5a5', fontSize: '0.85rem', marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Evaluating Model Pipeline...' : 'Run TrustShield Assessment'}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div>
          {result ? (
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: 20, marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Evaluated Entity
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
                    {result.username_masked}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    ID: {result.account_id}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="risk-meter">
                    <span className="risk-num" style={{ color: getScoreColor(result.risk_score) }}>
                      {result.risk_score.toFixed(1)}
                    </span>
                    <span className="risk-max">/ 100</span>
                  </div>
                  <span className={`badge badge-${result.risk_category.toLowerCase()}`}>
                    {result.risk_category} RISK
                  </span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Model Certainty: {(result.confidence_score * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              {/* Contributing Indicators */}
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Info size={16} color="#3b82f6" /> Contributing Behavioral Indicators
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {result.indicators.map((ind, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        background: 'var(--bg-secondary)', 
                        border: '1px solid var(--border-color)', 
                        borderRadius: 8, 
                        padding: 14,
                        borderLeft: `4px solid ${ind.impact === 'CRITICAL' ? '#ef4444' : ind.impact === 'HIGH_RISK' ? '#f97316' : ind.impact === 'MEDIUM_RISK' ? '#f59e0b' : '#10b981'}`
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{ind.title}</span>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          fontWeight: 700, 
                          fontFamily: 'var(--font-mono)',
                          color: ind.score_delta > 0 ? '#ef4444' : '#10b981'
                        }}>
                          {ind.score_delta > 0 ? `+${ind.score_delta}` : ind.score_delta} pts
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {ind.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="disclaimer-banner">
                <AlertTriangle size={18} color="#93c5fd" style={{ flexShrink: 0 }} />
                <div>
                  <strong>Ethical Governance Notice</strong>: {result.ethical_disclaimer}
                </div>
              </div>
            </div>
          ) : (
            <div className="panel" style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
              <ShieldCheck size={48} color="#1e293b" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Ready for Account Evaluation</h3>
              <p style={{ fontSize: '0.85rem', maxWidth: 400, margin: '0 auto' }}>
                Fill out the profile attributes on the left and submit. The pipeline will compute normalized ratios, profile completeness, and calibrated risk.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
