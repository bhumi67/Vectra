from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from routes.dashboard import router as dashboard_router
from routes.tickets import router as tickets_router
from routes.performance import router as performance_router
from routes.history import router as history_router

app = FastAPI(
    title="Vectra API",
    description="Support Ticket Intelligence System — Backend API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

REPORTS_DIR = Path(__file__).resolve().parent.parent / "reports"

if REPORTS_DIR.exists():
    app.mount(
        "/reports",
        StaticFiles(directory=str(REPORTS_DIR)),
        name="reports",
    )

app.include_router(dashboard_router)
app.include_router(tickets_router)
app.include_router(performance_router)
app.include_router(history_router)


@app.get("/")
def root():
    return {
        "name": "Vectra API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}
