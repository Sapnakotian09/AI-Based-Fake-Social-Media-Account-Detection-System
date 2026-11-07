import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Moon, Zap, MessageSquare, ShieldCheck, Bot, User, Sliders } from 'lucide-react';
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
    has_profile_image: true,
    avg_response_time_seconds: 120, // 2 minutes (human default)
    night_activity_percentage: 5,   // 5% (sleeps 12am-6am)
    message_similarity_rate: 0.20,  // 20% (natural diverse speech)
    interaction_reciprocity_rate: 0.60 // 60% (friends reply back)
  });

  const [showBehavioral, setShowBehavioral] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const applyPreset = (type) => {
    if (type === 'bot') {
      setFormData(prev => ({
        ...prev,
        avg_response_time_seconds: 1.5,
        night_activity_percentage: 45,
        message_similarity_rate: 0.90,
        interaction_reciprocity_rate: 0.02
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        avg_response_time_seconds: 120,
        night_activity_percentage: 5,
        message_similarity_rate: 0.15,
        interaction_reciprocity_rate: 0.65
      }));
    }
  };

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
        has_bio: true,
        avg_response_time_seconds: parseFloat(formData.avg_response_time_seconds),
        night_activity_percentage: parseFloat(formData.night_activity_percentage),
        message_similarity_rate: parseFloat(formData.message_similarity_rate),
        interaction_reciprocity_rate: parseFloat(formData.interaction_reciprocity_rate)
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

            {/* Behavioral Dynamics Section */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, padding: 14, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sliders size={14} /> Behavioral Signals
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => applyPreset('human')}
                    style={{ fontSize: '0.7rem', padding: '3px 7px', background: '#064e3b', border: '1px solid #059669', color: '#6ee7b7', borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <User size={11} /> Human Preset
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('bot')}
                    style={{ fontSize: '0.7rem', padding: '3px 7px', background: '#7f1d1d', border: '1px solid #dc2626', color: '#fca5a5', borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <Bot size={11} /> Bot Preset
                  </button>
                </div>
              </div>

              {/* 1. Reply Latency */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> Avg Reply Latency
                  </span>
                  <span style={{ color: formData.avg_response_time_seconds < 3 ? '#ef4444' : '#10b981', fontWeight: 600 }}>
                    {formData.avg_response_time_seconds}s {formData.avg_response_time_seconds < 3 ? '(Instant Bot)' : '(Human Typing)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="180"
                  step="0.5"
                  name="avg_response_time_seconds"
                  value={formData.avg_response_time_seconds}
                  onChange={handleChange}
                  style={{ width: '100%', accentColor: formData.avg_response_time_seconds < 3 ? '#ef4444' : '#10b981' }}
                />
              </div>

              {/* 2. Sleep Cycle / Night Activity */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Moon size={12} /> Night-Time Activity (12am-6am)
                  </span>
                  <span style={{ color: formData.night_activity_percentage > 30 ? '#ef4444' : '#10b981', fontWeight: 600 }}>
                    {formData.night_activity_percentage}% {formData.night_activity_percentage > 30 ? '(24/7 Server)' : '(Sleeps at Night)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  name="night_activity_percentage"
                  value={formData.night_activity_percentage}
                  onChange={handleChange}
                  style={{ width: '100%', accentColor: formData.night_activity_percentage > 30 ? '#ef4444' : '#10b981' }}
                />
              </div>

              {/* 3. Message Template Repetition */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Zap size={12} /> Message Template Similarity
                  </span>
                  <span style={{ color: formData.message_similarity_rate > 0.7 ? '#ef4444' : '#10b981', fontWeight: 600 }}>
                    {Math.round(formData.message_similarity_rate * 100)}% {formData.message_similarity_rate > 0.7 ? '(Copy-Paste Spam)' : '(Natural Variation)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  name="message_similarity_rate"
                  value={formData.message_similarity_rate}
                  onChange={handleChange}
                  style={{ width: '100%', accentColor: formData.message_similarity_rate > 0.7 ? '#ef4444' : '#10b981' }}
                />
              </div>

              {/* 4. Conversational Reciprocity */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MessageSquare size={12} /> Response Reciprocity
                  </span>
                  <span style={{ color: formData.interaction_reciprocity_rate < 0.1 ? '#ef4444' : '#10b981', fontWeight: 600 }}>
                    {Math.round(formData.interaction_reciprocity_rate * 100)}% {formData.interaction_reciprocity_rate < 0.1 ? '(One-Way Cold Spam)' : '(2-Way Conversations)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  name="interaction_reciprocity_rate"
                  value={formData.interaction_reciprocity_rate}
                  onChange={handleChange}
                  style={{ width: '100%', accentColor: formData.interaction_reciprocity_rate < 0.1 ? '#ef4444' : '#10b981' }}
                />
              </div>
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
