# AdPilot — Campaign Intelligence & Management Platform

AdPilot is a full-stack web application designed to centralize advertising campaign management and performance analysis. It enables users to manage campaigns, import daily performance data, monitor key performance indicators (KPIs), and identify performance patterns through analytical insights.

**Project status:** Actively developed  
**Repository:** [GitHub – AdPilot](https://github.com/Akshaya050/AdPilot)

## Features

- **Campaign Management:** Create, view, update, and manage advertising campaigns.
- **Performance Dashboard:** Monitor impressions, clicks, conversions, spend, revenue, CTR, CPC, CPA, and ROAS.
- **CSV Data Import:** Import daily campaign performance metrics.
- **Data Validation:** Validate imported campaign records and handle invalid or duplicate entries.
- **Campaign Analytics:** Analyze campaign performance and daily metrics.
- **Performance Insights:** Generate rule-based observations from campaign performance data.
- **Workspace Settings:** Manage application preferences.
- **REST API:** Backend API built with FastAPI, with interactive API documentation.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, CSS |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Data Processing | Pandas |
| Testing | Pytest |

## Project Structure

```text
AdPilot/
├── backend/
│   ├── app/
│   │   ├── analytics.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── routes.py
│   │   └── schemas.py
│   ├── main.py
│   └── requirements.txt
├── database/
├── docs/
│   └── sample_campaign_metrics.csv
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── tests/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Akshaya050/AdPilot.git
cd AdPilot
```

### 2. Set up the backend

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the backend:

```bash
python -m uvicorn main:app --app-dir backend --reload
```

Backend URL: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Key Performance Indicators

| Metric | Description |
|---|---|
| CTR | Click-through rate: clicks / impressions × 100 |
| CPC | Cost per click: spend / clicks |
| CPA | Cost per acquisition: spend / conversions |
| ROAS | Return on ad spend: revenue / spend |

## Data and Integration Scope

AdPilot currently uses sample and synthetic campaign performance data for demonstration and development.

The application does not currently connect to live Google Ads, Meta Ads, or other advertising platform accounts. Its analytics and insights operate on data available within the AdPilot application.

## Future Enhancements

- Integration with advertising platform APIs.
- Advanced campaign performance diagnostics.
- Enhanced data quality and validation.
- Automated reporting and export capabilities.
- Expanded testing and deployment.

## Project Purpose

This project demonstrates full-stack application development, REST API design, database integration, data processing, KPI calculations, and interactive analytical dashboards.

---

**Developed as an independent portfolio project.**