from pathlib import Path
from fastapi import APIRouter, Query
from typing import Optional
import pandas as pd

router = APIRouter(prefix="/api/predictions", tags=["history"])

HISTORY_PATH = Path(__file__).resolve().parents[2] / "data" / "prediction_history.csv"


def _ensure_history():
    if not HISTORY_PATH.exists():
        df = pd.DataFrame(columns=[
            "timestamp", "ticket_id", "customer_name", "text",
            "predicted_category", "confidence", "priority",
            "assigned_team", "risk_score", "sla", "escalated",
        ])
        HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(HISTORY_PATH, index=False)


@router.get("")
def list_predictions(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    escalated: Optional[bool] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=10, le=200),
):
    _ensure_history()
    df = pd.read_csv(HISTORY_PATH)

    if search:
        mask = df["text"].str.contains(search, case=False, na=False)
        df = df[mask]

    if category:
        df = df[df["predicted_category"] == category]

    if priority:
        df = df[df["priority"] == priority]

    if escalated is not None:
        df = df[df["escalated"] == escalated]

    total = len(df)
    start = (page - 1) * page_size
    end = start + page_size
    page_df = df.iloc[start:end] if total > 0 else df

    records = []
    for _, row in page_df.iterrows():
        records.append({
            "timestamp": row.get("timestamp", ""),
            "ticket_id": int(row.get("ticket_id", 0)),
            "customer_name": row.get("customer_name", ""),
            "text": str(row.get("text", ""))[:100],
            "predicted_category": row.get("predicted_category", ""),
            "confidence": row.get("confidence", 0),
            "priority": row.get("priority", ""),
            "assigned_team": row.get("assigned_team", ""),
            "risk_score": row.get("risk_score", 0),
            "sla": row.get("sla", ""),
            "escalated": bool(row.get("escalated", False)),
        })

    return {
        "predictions": records,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max((total + page_size - 1) // page_size, 1),
    }


@router.get("/categories")
def list_prediction_categories():
    _ensure_history()
    df = pd.read_csv(HISTORY_PATH)
    if df.empty:
        return {"categories": []}
    return {"categories": sorted(df["predicted_category"].unique().tolist())}


@router.delete("")
def clear_history():
    _ensure_history()
    df = pd.DataFrame(columns=[
        "timestamp", "ticket_id", "customer_name", "text",
        "predicted_category", "confidence", "priority",
        "assigned_team", "risk_score", "sla", "escalated",
    ])
    df.to_csv(HISTORY_PATH, index=False)
    return {"message": "Prediction history cleared"}
