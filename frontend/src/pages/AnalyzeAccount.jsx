import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { analyzeSingleAccount } from '../services/api';

export default function AnalyzeAccount({ onAnalyzeSuccess }) {
  const months = [
    { value: 0, label: 'January' },
    { value: 1, label: 'February' },
    { value: 2, label: 'March' },
    { value: 3, label: 'April' },
    { value: 4, label: 'May' },
    { value: 5, label: 'June' },
    { value: 6, label: 'July' },
    { value: 7, label: 'August' },
    { value: 8, label: 'September' },
    { value: 9, label: 'October' },
    { value: 10, label: 'November' },
    { value: 11, label: 'December' },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, i) => currentYear - i);

  // Default to June 2023 (like the user asked!)
  const [selectedMonth, setSelectedMonth] = useState(5); // June
  const [selectedYear, setSelectedYear] = useState(2023);
  const [calculatedDays, setCalculatedDays] = useState(500);

  const [formData, setFormData] = useState({
    username: '@instagram_user',
    followers_count: 150,
    following_count: 220,
    posts_count: 24,
    has_profile_image: true
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Auto-calculate days whenever Month or Year changes
  useEffect(() => {
    const joinedDate = new Date(selectedYear, selectedMonth, 15);
    const today = new Date();
    const diffTime = today - joinedDate;
    const days = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));
    setCalculatedDays(days);
  }, [selectedMonth, selectedYear]);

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
        account_age_days: calculatedDays,
        has_profile_image: Boolean(formData.has_profile_image),
        has_bio: true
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
        <p className="page-subtitle">Enter basic profile numbers (including Instagram Joined Date) to get an instant risk score.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Form */}
        <div className="panel" style={{ padding: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username / Handle</label>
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

            {/* Instagram Style Joined Month & Year */}
            <div className="form-group" style={{ background: '#111827', padding: '12px 14px', borderRadius: 8, border: '1px solid #1e293b' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8' }}>
                <Calendar size={14} /> Joined Date (Instagram "Date Joined")
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
                <div>
                  <select 
                    className="form-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  >
                    {months.map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <select 
                    className="form-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  >
                    {years.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 8 }}>
                Auto-calculated: <strong style={{ color: '#10b981' }}>{calculatedDays} days old</strong>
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
                Has Real Profile Picture
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Analyzing...' : 'Calculate Risk Score'}
            </button>
          </form>
        </div>

        {/* Output Card */}
        <div>
          {result ? (
            <div className="panel" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Account (Masked)</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{result.username_masked}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Joined: {months[selectedMonth].label} {selectedYear} ({calculatedDays} days)</div>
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
                ℹ️ <strong>Note for Mentor:</strong> Risk score is an indicator based on behavioral ratios and account age. All final moderation choices are made by humans.
              </div>
            </div>
          ) : (
            <div className="panel" style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>No account checked yet</div>
              <div style={{ fontSize: '0.82rem' }}>Pick the Joined Month & Year, enter followers, and click Calculate Risk Score.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
