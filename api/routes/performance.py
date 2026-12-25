from pathlib import Path
from fastapi import APIRouter
import pandas as pd
import pickle
import os

router = APIRouter(prefix="/api/model-performance", tags=["performance"])

PROJECT_ROOT = Path(__file__).resolve().parents[2]
REPORTS_DIR = PROJECT_ROOT / "reports"
DATA_DIR = PROJECT_ROOT / "data" / "processed"
MODELS_DIR = PROJECT_ROOT / "models"


def _generate_classification_report():
    try:
        from sklearn.metrics import classification_report

        model_path = MODELS_DIR / "category_model.pkl"
        test_labels_path = DATA_DIR / "y_category_test.pkl"
        X_test_path = DATA_DIR / "X_test.pkl"

        if not all(p.exists() for p in [model_path, test_labels_path, X_test_path]):
            return None

        with open(model_path, "rb") as f:
            model = pickle.load(f)
        with open(test_labels_path, "rb") as f:
            y_test = pickle.load(f)
        with open(X_test_path, "rb") as f:
            X_test = pickle.load(f)

        y_pred = model.predict(X_test)
        report = classification_report(y_test, y_pred, output_dict=True)

        per_class = []
        for label, metrics in report.items():
            if label in ("accuracy", "macro avg", "weighted avg"):
                continue
            per_class.append({
                "class": label,
                "precision": round(metrics["precision"] * 100, 1),
                "recall": round(metrics["recall"] * 100, 1),
                "f1": round(metrics["f1-score"] * 100, 1),
                "support": int(metrics["support"]),
            })

        per_class.sort(key=lambda x: x["support"], reverse=True)

        summary = {}
        accuracy_val = report.get("accuracy", 0)
        summary["accuracy"] = round(float(accuracy_val) * 100, 1)

        for key in ("macro avg", "weighted avg"):
            if key in report:
                val = report[key]
                if isinstance(val, dict):
                    summary[key] = {
                        "precision": round(val.get("precision", 0) * 100, 1),
                        "recall": round(val.get("recall", 0) * 100, 1),
                        "f1": round(val.get("f1-score", 0) * 100, 1),
                        "support": int(val.get("support", 0)),
                    }

        return {"per_class": per_class, "summary": summary}
    except Exception:
        return None


@router.get("")
def get_model_performance():
    metrics_path = REPORTS_DIR / "category_model_metrics.csv"

    models = []
    best_model = None
    best_f1 = -1

    if metrics_path.exists():
        df = pd.read_csv(metrics_path)
        for _, row in df.iterrows():
            model_data = {
                "name": row["Model"],
                "accuracy": round(float(row["Accuracy"]) * 100, 2),
                "precision": round(float(row["Precision"]) * 100, 2),
                "recall": round(float(row["Recall"]) * 100, 2),
                "f1": round(float(row["F1"]) * 100, 2),
            }
            models.append(model_data)
            if float(row["F1"]) > best_f1:
                best_f1 = float(row["F1"])
                best_model = model_data["name"]

    confusion_matrices = []
    for f in REPORTS_DIR.glob("*_confusion_matrix.png"):
        confusion_matrices.append({
            "model": f.stem.replace("_confusion_matrix", "").replace("_", " ").title(),
            "filename": f.name,
            "url": f"/api/model-performance/confusion-matrix/{f.name}",
        })

    last_training_date = "Unknown"
    if metrics_path.exists():
        mtime = os.path.getmtime(metrics_path)
        from datetime import datetime
        last_training_date = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M:%S")

    classification_report = _generate_classification_report()

    return {
        "models": models,
        "best_model": best_model,
        "best_f1": round(best_f1 * 100, 2),
        "confusion_matrices": confusion_matrices,
        "last_training_date": last_training_date,
        "classification_report": classification_report,
    }


@router.get("/confusion-matrix/{filename}")
def get_confusion_matrix(filename: str):
    from fastapi.responses import FileResponse
    filepath = REPORTS_DIR / filename
    if not filepath.exists():
        return {"error": True, "message": "File not found"}
    return FileResponse(filepath, media_type="image/png")
