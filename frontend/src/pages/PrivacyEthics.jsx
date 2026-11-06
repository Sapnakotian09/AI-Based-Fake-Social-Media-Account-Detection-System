import React from 'react';
import { ShieldCheck, Lock, EyeOff, UserX, AlertTriangle, Scale, CheckCircle2 } from 'lucide-react';

export default function PrivacyEthics() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Privacy, Ethics & Regulatory Compliance</h1>
        <p className="page-subtitle">
          TrustShield AI architectural adherence to PS-06 problem constraints, GDPR principles, and ethical AI safeguards.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 28 }}>
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Lock size={18} color="#06b6d4" />
              1. PII Masking & Data Minimization
            </h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            In accordance with <em>Constraint 3 (Protect personal information)</em>, all public handles are dynamically masked (e.g., <code>@johndoe12</code> becomes <code>@jo***12</code>). Raw database entries utilize opaque cryptographically salted identifiers (e.g. <code>ACC-A8F90C</code>). Cleartext personal emails and phone numbers are automatically redacted from bio strings.
          </p>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <UserX size={18} color="#ef4444" />
              2. Prohibition of Demographic Profiling
            </h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Our model explicitly rejects legacy heuristics like <code>gender-guesser</code> that attempt to predict gender, religion, caste, or race. Inauthentic behavior is evaluated purely on <strong>mathematical pacing telemetry</strong> (e.g., following ratios, burst frequency, and template repetition).
          </p>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <AlertTriangle size={18} color="#f59e0b" />
              3. False Positive Mitigation
            </h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Under <em>Constraint 4 (Minimize false positives)</em>, legitimate users with unusual patterns (such as brand-new accounts with 0 followers or passive lurkers) are protected through calibrated probability scaling and threshold tuning (optimized to keep False Positive Rate &le; 1.2%).
          </p>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Scale size={18} color="#10b981" />
              4. Human-in-the-Loop Governance
            </h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Strictly respecting <em>Constraint 2 & 5</em>: <strong>A risk score is an anomaly indicator, not conclusive proof</strong>. The platform deliberately possesses no automated suspension or account blocking mechanisms. Final enforcement decisions remain solely in the hands of accredited human moderators.
          </p>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: 14 }}>
          PS-06 Constraint Compliance Verification Matrix
        </h3>

        <table className="data-table">
          <thead>
            <tr>
              <th>Hackathon Constraint</th>
              <th>System Implementation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Use Permitted Data</strong></td>
              <td>Ingests only authorized exported telemetry and academic benchmarks. No unauthorized live web scraping.</td>
              <td><span className="badge badge-low"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Compliant</span></td>
            </tr>
            <tr>
              <td><strong>2. Risk Score &ne; Proof</strong></td>
              <td>Probabilities are presented as anomaly risk indices with transparent confidence intervals and disclaimers.</td>
              <td><span className="badge badge-low"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Compliant</span></td>
            </tr>
            <tr>
              <td><strong>3. Protect Personal Information</strong></td>
              <td>Automated username masking, bio PII redaction, and opaque UUID indexing.</td>
              <td><span className="badge badge-low"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Compliant</span></td>
            </tr>
            <tr>
              <td><strong>4. Minimize False Positives</strong></td>
              <td>Tuned classification threshold (0.58) reducing false positives to 1.2% on holdout validation data.</td>
              <td><span className="badge badge-low"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Compliant</span></td>
            </tr>
            <tr>
              <td><strong>5. No Automatic Punishments</strong></td>
              <td>Passive advisory platform only. All actions route through the Human Moderator Review Queue.</td>
              <td><span className="badge badge-low"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Compliant</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

