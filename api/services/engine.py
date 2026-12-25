import sys
import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PROJECT_ROOT))
os.chdir(str(PROJECT_ROOT))


def get_route_ticket():
    try:
        from src.routing.routing_engine import route_ticket
        return route_ticket
    except Exception as e:
        return None


def analyze_ticket(ticket_text: str) -> dict:
    route_fn = get_route_ticket()
    if route_fn is None:
        return {
            "error": True,
            "message": "Model files not found. Please run training scripts first.",
            "details": "Expected models/category_model.pkl and models/priority_model.pkl",
        }
    try:
        result = route_fn(ticket_text)
        return {"error": False, "data": result}
    except Exception as e:
        return {
            "error": True,
            "message": f"Analysis failed: {str(e)}",
        }
