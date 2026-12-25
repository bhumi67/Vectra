# Vectra — Support Ticket Intelligence System

Vectra is a support-ticket intelligence application that uses machine learning to classify incoming tickets, predict priority, and support team routing through an operations dashboard.

## Features

- **Ticket category prediction** across 10 support categories
- **Priority prediction** (High / Medium / Low)
- **Team routing** based on predicted category
- **Risk scoring and escalation logic**
- **Prediction confidence scores**
- **Operations dashboard** with ticket, workload, and model-performance views
- **Prediction history** for analyses performed through the application

## Technology

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, Tailwind CSS, Chart.js |
| Backend | Python, FastAPI, Uvicorn, pandas |
| Machine learning | scikit-learn, NLTK, TF-IDF |
| Model storage | Pickle; Git LFS for trained model files |

## Repository structure

```text
Vectra/
├── api/                  # FastAPI application and routes
├── data/
│   ├── processed/        # Processed dataset and model input artifacts
│   └── prediction_history.csv
├── models/               # Trained category and priority models (Git LFS)
├── reports/              # Model evaluation reports
├── src/                  # Preprocessing, models, and routing pipeline
├── vectra-dashboard/     # Next.js frontend
├── .gitattributes
├── .gitignore
├── Makefile
└── requirements.txt
```

## Run locally

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git and Git LFS

### 1. Clone the repository

```bash
git clone https://github.com/bhumi67/Vectra.git
cd Vectra
```

### 2. Install Git LFS files

```bash
git lfs install
git lfs pull
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
python -m pip install -r api/requirements.txt
cd vectra-dashboard
npm ci
cd ..
```

### 4. Start the backend

From the repository root:

```bash
python -m uvicorn api.main:app --reload --port 8000
```

### 5. Start the frontend

In a second terminal:

```bash
cd vectra-dashboard
npm run dev
```

Open the frontend at `http://localhost:3000`. The API runs at `http://localhost:8000`.

> The application expects the trained model files in `models/` and processed artifacts in `data/processed/`. These files are included in the repository; the two large trained models are stored with Git LFS.

## Data and privacy

The committed `data/prediction_history.csv` starts with headers only. New prediction history is generated locally when the application is used. Do not commit real customer names, ticket text, credentials, API keys, or other private data.

## Notes

- Model files are stored using Git LFS because they exceed GitHub's regular 100 MB file limit.
- The `.next/`, `node_modules/`, Python cache, and temporary editor files are excluded from version control.
