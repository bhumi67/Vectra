"""
Phase 4: Train Category Prediction Model
Professional training script with evaluation reports.
"""

import os
import pickle
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    ConfusionMatrixDisplay
)

# ==========================================================
# PATHS
# ==========================================================

DATA_DIR = "data/processed"
MODELS_DIR = "models"
REPORTS_DIR = "reports"

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(REPORTS_DIR, exist_ok=True)

# ==========================================================
# LOAD DATA
# ==========================================================

print("Loading processed data...")

X_train = pickle.load(open(f"{DATA_DIR}/X_train.pkl", "rb"))
X_test = pickle.load(open(f"{DATA_DIR}/X_test.pkl", "rb"))

y_train = pickle.load(open(f"{DATA_DIR}/y_category_train.pkl", "rb"))
y_test = pickle.load(open(f"{DATA_DIR}/y_category_test.pkl", "rb"))

print("Done.\n")

# ==========================================================
# MODELS
# ==========================================================

models = {
    "Logistic Regression": LogisticRegression(
        max_iter=1000,
        random_state=42
    ),

    "Linear SVM": LinearSVC(
        random_state=42
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        n_jobs=-1
    )
}

results = []

best_model = None
best_name = ""
best_f1 = -1

# ==========================================================
# TRAIN
# ==========================================================

for name, model in models.items():

    print("=" * 70)
    print(name)
    print("=" * 70)

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    recall = recall_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    f1 = f1_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0
    )

    print(f"Accuracy : {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall   : {recall:.4f}")
    print(f"F1 Score : {f1:.4f}")

    print("\nClassification Report\n")

    print(
        classification_report(
            y_test,
            y_pred,
            zero_division=0
        )
    )

    cm = confusion_matrix(y_test, y_pred)

    disp = ConfusionMatrixDisplay(
        confusion_matrix=cm,
        display_labels=sorted(y_train.unique())
    )

    fig, ax = plt.subplots(figsize=(10, 8))
    disp.plot(ax=ax, xticks_rotation=45)

    plt.title(name)

    plt.tight_layout()

    filename = name.lower().replace(" ", "_")

    plt.savefig(
        f"{REPORTS_DIR}/{filename}_confusion_matrix.png"
    )

    plt.close()

    results.append({
        "Model": name,
        "Accuracy": accuracy,
        "Precision": precision,
        "Recall": recall,
        "F1": f1
    })

    if f1 > best_f1:
        best_f1 = f1
        best_model = model
        best_name = name

# ==========================================================
# SAVE RESULTS
# ==========================================================

metrics_df = pd.DataFrame(results)

metrics_df.to_csv(
    f"{REPORTS_DIR}/category_model_metrics.csv",
    index=False
)

pickle.dump(
    best_model,
    open(f"{MODELS_DIR}/category_model.pkl", "wb")
)

print("\n")
print("=" * 70)
print(f"BEST MODEL : {best_name}")
print(f"Weighted F1: {best_f1:.4f}")
print("=" * 70)

print("\nModel saved to models/category_model.pkl")

print("Metrics saved to reports/category_model_metrics.csv")

print("Confusion matrices saved in reports/")