# TrustGuard GRC — AI-Powered Continuous GRC Platform

> **Subtitle:** *From Compliance Documents to Continuous Trust*

TrustGuard GRC is an evidence-driven, continuous Governance, Risk, and Compliance (GRC) platform. It eliminates the gap between static policy compliance documents ("WHAT THE POLICY SAYS") and operational reality ("WHAT IS ACTUALLY HAPPENING").

---

## 🏛️ Central Concept Flow

```
POLICY DOCUMENT ➔ REQUIREMENT ➔ RISK ➔ CONTROL ➔ EVIDENCE ➔ VERIFICATION ➔ COMPLIANCE SCORE ➔ REMEDIATION
```

---

## 🌟 Key Features

1. **AI Document Requirement Extraction:** Upload security policy PDFs (ISO 27001, SOC 2, GDPR, Access Control policies). Gemini AI parses PDF text using PyMuPDF and extracts structured requirements, source text quotes, potential risks, and recommended controls.
2. **Deterministic Risk Engine:** Calculates Risk Score ($Likelihood \times Impact$, 1–25) and maps severity to `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`.
3. **Interactive 5×5 Risk Matrix Heatmap:** Visualize risks dynamically on a 5×5 grid.
4. **Continuous Control Verification Engine:** Tests controls against mock external operational connectors (Identity Provider IAM, Employee LMS Training, Asset Scanner/Patch Management) yielding `PASS`, `PARTIAL`, or `FAIL` statuses.
5. **Deterministic Compliance Engine:** Calculates overall organization compliance score deterministically using:
   $$\text{Compliance Score} = \frac{\text{Passed Controls} + 0.5 \times \text{Partial Controls}}{\text{Total Controls}} \times 100$$
6. **Automated Remediation Engine:** Spawns remediation tasks automatically when control verifications yield `PARTIAL` or `FAIL` status.
7. **Immutable Audit Trail & Report Generator:** Records all security operations and generates executive audit reports.
8. **Role-Based Access Control (RBAC):** Supports `ADMIN`, `COMPLIANCE_MANAGER`, `AUDITOR`, `ANALYST`, and `VIEWER` roles.

---

## 🛠️ Technology Stack

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Axios.
* **Backend:** Python 3.11+, FastAPI, SQLAlchemy, Pydantic v2, PyMuPDF, PyTest.
* **Database:** PostgreSQL / Supabase supported via `DATABASE_URL` (defaults to zero-config local SQLite).
* **AI Provider:** Google Gemini API (with built-in heuristic fallback).

---

## 🚀 Quick Start (Local Windows Setup)

### 1. Backend Setup

```powershell
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run Database Seed (Populates demo org, policies, risks, controls, and evidence)
python seed_data.py

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

FastAPI interactive Swagger API documentation will be live at: `http-[#]127.0.0.1:8000/docs`

---

### 2. Frontend Setup

Open a new terminal window:

```powershell
cd frontend

# Install dependencies
npm install

# Start Next.js development server
npm run dev
```

Next.js frontend will be live at: `http-[#]localhost:3000`

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN (CISO)** | `admin@enterprise.com` | `password123` |
| **COMPLIANCE MANAGER** | `compliance@enterprise.com` | `password123` |
| **AUDITOR** | `auditor@enterprise.com` | `password123` |
| **ANALYST** | `analyst@enterprise.com` | `password123` |

---

## 🎬 End-to-End Demo Scenario Walkthrough

1. **Login:** Navigate to `http://localhost:3000/login` and sign in with `admin@enterprise.com`.
2. **Dashboard:** View live compliance score (e.g. 75%), critical risk count, failed control count, and framework coverage.
3. **Upload Policy Document:** Go to **Documents**, upload `uploaded_documents/Security_Access_Control_Policy.pdf` (or click "Analyze with AI").
4. **AI Extraction:** Review extracted requirements, preserved source text quotes, confidence scores, and recommended controls.
5. **Interactive Risk Matrix:** Open **Risk Management** to inspect the 5×5 Likelihood vs Impact heatmap grid.
6. **Continuous Control Verification:** Open **Controls & Testing**, click **"Run Automated Control Verification"**.
   - Mock IAM returns 47 privileged accounts (44 with MFA, 3 missing MFA).
   - Control status becomes **PARTIAL**.
   - Remediation task is automatically created for SecOps.
   - Compliance score updates in real-time on the Dashboard!
7. **Remediation Board:** Open **Remediation Tasks** to move tasks from `OPEN` ➔ `IN_PROGRESS` ➔ `RESOLVED`.
8. **Audit Report:** Open **Audit Reports**, click **"Generate Audit Report"**, and print/view the executive summary.

---

## 🧪 Running Automated Backend Tests

```powershell
cd backend
.\venv\Scripts\python.exe -m pytest
```

---

## 🌐 Zero-Cost Cloud Deployment Guide

* **Frontend:** Deploy `frontend/` to **Vercel** (`npm run build`). Set `NEXT_PUBLIC_API_URL` environment variable.
* **Backend:** Deploy `backend/` to **Render** Web Service (Python 3.11). Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
* **Database:** Create a free PostgreSQL database on **Supabase** and set `DATABASE_URL`.
* **AI:** Obtain a free Gemini API key from Google AI Studio and set `GEMINI_API_KEY`.
