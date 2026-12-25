from pathlib import Path
from fastapi import APIRouter, Query
from typing import Optional
import pandas as pd

from services.engine import analyze_ticket

router = APIRouter(prefix="/api/tickets", tags=["tickets"])

DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "processed"
HISTORY_PATH = Path(__file__).resolve().parents[2] / "data" / "prediction_history.csv"


@router.get("")
def list_tickets(
    search: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=10, le=200),
):
    cleaned_path = DATA_DIR / "cleaned_tickets.csv"
    df = pd.read_csv(cleaned_path)

    df = df.reset_index()
    df = df.rename(columns={"index": "ticket_id"})
    df["ticket_id"] = df["ticket_id"] + 1

    if search:
        mask = df["text"].str.contains(search, case=False, na=False)
        df = df[mask]

    if priority:
        df = df[df["priority"] == priority]

    if category:
        df = df[df["queue"] == category]

    total = len(df)
    start = (page - 1) * page_size
    end = start + page_size
    page_df = df.iloc[start:end]

    tickets = []
    for _, row in page_df.iterrows():
        tickets.append({
            "ticket_id": int(row["ticket_id"]),
            "subject": str(row["text"])[:120] + ("..." if len(str(row["text"])) > 120 else ""),
            "category": row["queue"],
            "priority": row["priority"],
            "type": row.get("type", ""),
            "text": str(row["text"]),
        })

    return {
        "tickets": tickets,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.get("/categories")
def list_categories():
    cleaned_path = DATA_DIR / "cleaned_tickets.csv"
    df = pd.read_csv(cleaned_path)
    return {"categories": sorted(df["queue"].unique().tolist())}


@router.get("/{ticket_id}")
def get_ticket(ticket_id: int):
    cleaned_path = DATA_DIR / "cleaned_tickets.csv"
    df = pd.read_csv(cleaned_path)
    df = df.reset_index()
    df = df.rename(columns={"index": "ticket_id"})
    df["ticket_id"] = df["ticket_id"] + 1

    row = df[df["ticket_id"] == ticket_id]
    if row.empty:
        return {"error": True, "message": "Ticket not found"}

    row = row.iloc[0]
    return {
        "ticket_id": int(row["ticket_id"]),
        "subject": str(row["text"]),
        "category": row["queue"],
        "priority": row["priority"],
        "type": row.get("type", ""),
        "text": str(row["text"]),
    }


@router.post("/{ticket_id}/analyze")
def analyze_ticket_by_id(ticket_id: int):
    cleaned_path = DATA_DIR / "cleaned_tickets.csv"
    df = pd.read_csv(cleaned_path)
    df = df.reset_index()
    df = df.rename(columns={"index": "ticket_id"})
    df["ticket_id"] = df["ticket_id"] + 1

    row = df[df["ticket_id"] == ticket_id]
    if row.empty:
        return {"error": True, "message": "Ticket not found"}

    row = row.iloc[0]
    ticket_text = str(row["text"])

    result = analyze_ticket(ticket_text)

    if result.get("error"):
        return {
            "error": True,
            "message": result["message"],
            "ticket": {
                "ticket_id": int(row["ticket_id"]),
                "subject": ticket_text[:200],
                "category": row["queue"],
                "priority": row["priority"],
                "text": ticket_text,
                "customer_name": f"Customer #{ticket_id}",
            },
        }

    analysis = result["data"]

    customer_names = [
        "Alex Thompson", "Maria Garcia", "James Wilson", "Sarah Chen",
        "David Kim", "Emma Rodriguez", "Michael Brown", "Lisa Anderson",
        "Robert Taylor", "Jennifer Martinez",
    ]
    customer_name = customer_names[ticket_id % len(customer_names)]

    history_record = {
        "timestamp": pd.Timestamp.now().isoformat(),
        "ticket_id": int(row["ticket_id"]),
        "customer_name": customer_name,
        "text": ticket_text[:200],
        "predicted_category": analysis["category"],
        "confidence": analysis["confidence"],
        "priority": analysis["priority"],
        "assigned_team": analysis["assigned_team"],
        "risk_score": analysis["risk_score"],
        "sla": analysis["sla"],
        "escalated": analysis["escalate"],
    }

    _save_to_history(history_record)

    return {
        "error": False,
        "ticket": {
            "ticket_id": int(row["ticket_id"]),
            "customer_name": customer_name,
            "subject": ticket_text[:200],
            "description": ticket_text,
            "category": row["queue"],
            "priority": row["priority"],
        },
        "analysis": analysis,
    }


def _save_to_history(record: dict):
    try:
        HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
        new_row = pd.DataFrame([record])

        if HISTORY_PATH.exists():
            existing = pd.read_csv(HISTORY_PATH)
            updated = pd.concat([existing, new_row], ignore_index=True)
        else:
            updated = new_row

        updated.to_csv(HISTORY_PATH, index=False)
    except Exception:
        pass
