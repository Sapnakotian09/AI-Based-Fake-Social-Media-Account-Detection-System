# TrustShield AI 🛡️
## PS-06: AI-Based Fake Social Media Account Detection System

[![Python Version](https://img.shields.io/badge/Python-3.10%20%7C%203.14-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF.svg)](https://vitejs.dev)
[![NetworkX](https://img.shields.io/badge/NetworkX-3.2-orange.svg)](https://networkx.org)
[![Licence](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**TrustShield AI** is a production-grade, human-in-the-loop cybersecurity platform built from scratch to detect inauthentic social media accounts and coordinated bot farms while strictly preserving privacy, minimizing false positives, and safeguarding legitimate users.

---

## 🏛️ System Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│               TrustShield AI Frontend (React + Vite)                   │
│  ┌────────────────┬───────────────────┬──────────────────────────────┐ │
│  │   Dashboard    │ Account Inspector │ Coordinated Network (SVG/NX) │ │
│  │ (Recharts,KPI) │ (Risk Gauge, XAI) │ (Cluster & Similarity Graph) │ │
│  └────────────────┴───────────────────┴──────────────────────────────┘ │
│  ┌────────────────────────────────────┬──────────────────────────────┐ │
│  │       Batch CSV Ingestion          │    Moderator Review Queue    │ │
│  │   (Validation & Schema Parser)     │ (Human-in-the-Loop Decisions)│ │
│  └────────────────────────────────────┴──────────────────────────────┘ │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ REST API (JSON / Multipart)
┌───────────────────────────────────▼────────────────────────────────────┐
│                    FastAPI Backend Engine (Python)                     │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Privacy & Sanitization: Dynamic Username Masking (@us***45)      │  │
│  │ Sensitive PII Redaction (Emails, Phone Numbers, Exact Locations) │  │
│  └──────────────────────────────────┬───────────────────────────────┘  │
│  ┌──────────────────────────────────▼───────────────────────────────┐  │
│  │ Machine Learning Pipeline:                                       │  │
│  │  • Calibrated Random Forest (Sigmoid Scaling: Risk Score 0–100)   │  │
│  │  • Tuned Decision Threshold (0.58) -> FPR ≤ 1.2%                 │  │
│  │  • Explainability Engine (Transparent Point-Contribution Cards)  │  │
│  │  • Cosine Similarity & TF-IDF Semantic Pattern Matcher           │  │
│  │  • NetworkX Coordinated Bot-Farm Community Cluster Detection     │  │
│  └──────────────────────────────────┬───────────────────────────────┘  │
│  ┌──────────────────────────────────▼───────────────────────────────┐  │
│  │ SQLite Database (SQLAlchemy): Accounts, Clusters, Review Audits  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 PS-06 Requirements & Implementation Matrix

| Requirement | Description | Implementation in TrustShield AI | Status |
| :--- | :--- | :--- | :---: |
| **1. Risk Scoring** | Continuous risk score between 0 and 100 with uncertainty | Calibrated probability scaling (`CalibratedClassifierCV`) generating an interpretable 0–100 risk score and confidence metric. | ✅ Completed |
| **2. Profile & Activity Analysis** | Followers, following, posts, age, completeness, pacing | Extracts 14 normalized telemetry ratios including following-to-follower ratio, activity reputation, and posts-per-day pacing. | ✅ Completed |
| **3. Suspicious Similarities** | Cross-account pattern alignment and description similarities | Multidimensional Cosine Similarity combining normalized telemetry vectors and TF-IDF semantic embeddings. | ✅ Completed |
| **4. Network Visualization** | Graph of accounts, clusters, and connections | **NetworkX** graph engine mapping accounts as nodes, similarity as weighted edges, and Louvain/connected clusters. | ✅ Completed |
| **5. Explainable AI & Review UI** | Understandable contributing indicators & moderator console | Point-delta explanation cards explaining *why* an account was flagged; human review statuses (`Pending`, `Reviewed`, `Escalated`, `False Positive`). | ✅ Completed |
| **Constraint 1: Permitted Data** | No unauthorized scraping | Ingests authorized CSV exports and academic benchmarks; zero unauthorized scrapers. | ✅ Completed |
| **Constraint 2: Advisory Scoring** | Risk score $\neq$ proof of fake account | Prominent ethical disclaimers across UI; scores framed as anomaly indicators. | ✅ Completed |
| **Constraint 3: PII Protection** | Protect personal information | Dynamic username masking (`@al***99`), opaque hash IDs (`ACC-XXXX`), and bio PII redaction. | ✅ Completed |
| **Constraint 4: Minimize False Positives** | Protect unusual genuine accounts | Decision threshold tuned to **0.58**, suppressing False Positive Rate down to **1.2%** on holdout test set. | ✅ Completed |
| **Constraint 5: No Automatic Bans** | No automatic suspensions or punishments | Platform is strictly advisory; human moderators hold exclusive operational authority. | ✅ Completed |

---

## 🚀 Quickstart Guide

### Prerequisites
- **Python**: 3.10+ (Tested up to Python 3.14)
- **Node.js**: v18+ (Tested on Node v24.19.0)

---

### Step 1: Start the Backend Server

1. Open a terminal in the project directory:
   ```powershell
   cd backend
   ```
2. Install Python dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Run the automated test suite to verify the ML pipeline:
   ```powershell
   python -m pytest tests/test_api.py -v
   ```
4. Start the backend application:
   ```powershell
   python run.py
   ```
   *The backend will launch on **http://localhost:8000** (Interactive Swagger docs available at **http://localhost:8000/docs**).*

---

### Step 2: Start the Frontend UI

1. Open a second terminal window:
   ```powershell
   cd frontend
   ```
2. Install frontend packages:
   ```powershell
   npm.cmd install --legacy-peer-deps
   ```
3. Launch the development server:
   ```powershell
   npm.cmd run dev
   ```
   *Open your browser at **http://localhost:5173** to view TrustShield AI.*

---

## 📊 Machine Learning Model Details

- **Algorithm**: Calibrated Random Forest Classifier (`CalibratedClassifierCV` with Sigmoid scaling) compared against Calibrated Logistic Regression.
- **Dataset Provenance**: Evaluated on 4,018 profiles (Cresci-2015 academic benchmark with sanitized PII + synthetic behavioral archetypes).
- **Validation ROC-AUC**: `0.9994`
- **Tuned Threshold Performance (0.58)**:
  - **Precision**: `98.71%`
  - **Recall**: `98.71%`
  - **F1 Score**: `98.71%`
  - **False Positive Rate**: **`1.20%`** (Only 5 false positives across 416 genuine test accounts)

---

## 🔒 Privacy & Ethical Governance Charter

1. **No Demographic Profiling**: TrustShield AI strictly prohibits inferring gender, race, or religion.
2. **Data Minimization**: Full names and contact details are permanently stripped prior to feature extraction.
3. **Audit Trail**: Every moderator decision (Pending $\rightarrow$ False Positive / Reviewed / Escalated) is logged into an immutable database audit trail.
4. **Human Authority**: The platform enforces a strict separation between anomaly detection and punitive action.

---

## 👥 Hackathon Team Collaboration
Repository: [Sapnakotian09/AI-Based-Fake-Social-Media-Account-Detection-System](https://github.com/Sapnakotian09/AI-Based-Fake-Social-Media-Account-Detection-System.git)
Developed for **PS-06 Hackathon Challenge**.

