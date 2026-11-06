import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { uploadBatchCSV } from '../services/api';

export default function BatchUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSummary(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a valid CSV file first.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await uploadBatchCSV(file);
      setSummary(res);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setError(err.message || "Failed to process batch CSV.");
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csvContent = "username,followers_count,following_count,posts_count,favourites_count,listed_count,account_age_days,has_profile_image,has_bio,has_url,bio_text\n" +
      "@crypto_bot_sample,8,2900,450,2,0,15,false,false,true,Claim free crypto rewards now!\n" +
      "@normal_user_sample,420,380,820,1500,12,650,true,true,true,Digital artist and nature photographer\n" +
      "@brand_account_sample,12000,450,3400,2800,95,1200,true,true,true,Official community channel for tech updates";
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "trustshield_permitted_schema.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Batch CSV Ingestion</h1>
        <p className="page-subtitle">
          Upload bulk social media metadata records for high-throughput anomaly screening and queue ingestion.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 480px) 1fr', gap: 28 }}>
        {/* Upload Box */}
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Upload Permitted CSV</h2>
            <button className="btn btn-secondary" onClick={downloadSampleTemplate} style={{ fontSize: '0.75rem', padding: '6px 10px' }}>
              <Download size={14} /> Download Template
            </button>
          </div>

          <div 
            style={{ 
              border: '2px dashed var(--border-light)', 
              borderRadius: 12, 
              padding: 36, 
              textAlign: 'center', 
              background: 'var(--bg-secondary)',
              cursor: 'pointer',
              marginBottom: 20
            }}
            onClick={() => document.getElementById('csvFileInput').click()}
          >
            <UploadCloud size={44} color="#3b82f6" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
              {file ? file.name : "Click or drag CSV file to upload"}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Permitted columns: followers, following, posts, age, bio (PII automatically stripped)
            </div>
            <input 
              id="csvFileInput" 
              type="file" 
              accept=".csv" 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
            />
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', borderRadius: 8, color: '#fca5a5', fontSize: '0.85rem', marginBottom: 16 }}>
              <AlertCircle size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
              {error}
            </div>
          )}

          <button 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center' }} 
            disabled={!file || loading}
            onClick={handleUpload}
          >
            {loading ? "Processing Records..." : "Ingest & Screen Accounts"}
          </button>
        </div>

        {/* Upload Summary */}
        <div>
          {summary ? (
            <div className="panel">
              <div className="panel-header">
                <h2 className="panel-title" style={{ color: '#10b981' }}>
                  <CheckCircle size={20} color="#10b981" /> Batch Ingestion Complete
                </h2>
                <span className="badge badge-low">Success</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div style={{ background: 'var(--bg-secondary)', padding: 16, borderRadius: 8 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL PROCESSED</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    {summary.total_processed}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: 16, borderRadius: 8 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>NEW PROFILES STORED</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    {summary.newly_saved}
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Processed Sample Preview (PII Masked)
              </h3>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Risk Score</th>
                    <th>Category</th>
                  </tr>
                </thead>
                <tbody>
                  {(summary.sample_preview || []).map((p, idx) => (
                    <tr key={idx}>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{p.username_masked}</td>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{p.risk_score.toFixed(1)}%</td>
                      <td>
                        <span className={`badge badge-${p.risk_category.toLowerCase()}`}>
                          {p.risk_category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="panel">
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Compliance & Privacy Schema</h3>
              <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.8, paddingLeft: 20 }}>
                <li><strong>No Scraping:</strong> Only permitted metadata exported via authorized mechanisms or research files is processed.</li>
                <li><strong>PII Sanitization:</strong> Full names, phone numbers, and real usernames are masked upon ingestion.</li>
                <li><strong>No Demographics:</strong> No sensitive demographic profiling (gender, religion, race).</li>
                <li><strong>Human-in-the-Loop:</strong> Accounts identified above the tuned threshold are placed in the Moderator Queue for final review.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

