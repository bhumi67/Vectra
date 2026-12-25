"""
Phase 5: Ticket Priority Prediction Model
Predicts: High / Medium / Low priority
"""

import pickle

from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score


# -------------------------------------------------------
# 1. LOAD PROCESSED DATA (same TF-IDF from Phase 3)
# -------------------------------------------------------

X_train = pickle.load(open("data/processed/X_train.pkl", "rb"))
X_test = pickle.load(open("data/processed/X_test.pkl", "rb"))

y_train = pickle.load(open("data/processed/y_priority_train.pkl", "rb"))
y_test = pickle.load(open("data/processed/y_priority_test.pkl", "rb"))


# -------------------------------------------------------
# 2. DEFINE MODELS
# -------------------------------------------------------

models = {
    "Logistic Regression": LogisticRegression(max_iter=1000),
    "Linear SVM": LinearSVC(),
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42)
}

results = {}


# -------------------------------------------------------
# 3. TRAIN + EVALUATE MODELS
# -------------------------------------------------------

for name, model in models.items():
    print(f"\nTraining {name}...")

    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    results[name] = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision": precision_score(y_test, y_pred, average="weighted"),
        "recall": recall_score(y_test, y_pred, average="weighted"),
        "f1": f1_score(y_test, y_pred, average="weighted")
    }

    print(f"{name} results:")
    print(results[name])


# -------------------------------------------------------
# 4. SELECT BEST MODEL
# -------------------------------------------------------

best_model_name = max(results, key=lambda x: results[x]["f1"])
best_model = models[best_model_name]

print("\nBEST PRIORITY MODEL:", best_model_name)


# -------------------------------------------------------
# 5. SAVE MODEL
# -------------------------------------------------------

pickle.dump(best_model, open("models/priority_model.pkl", "wb"))

print("\nPriority model saved at models/priority_model.pkl")