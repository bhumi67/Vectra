"""
Phase 6: Intelligent Routing Engine
Predicts:
- Category
- Priority
- Confidence
- Top 3 Predictions
- Risk Score
- Assigned Team
- SLA
- Escalation
"""

import pickle

# -------------------------------------------------------
# LOAD MODELS
# -------------------------------------------------------

category_model = pickle.load(open("models/category_model.pkl", "rb"))
priority_model = pickle.load(open("models/priority_model.pkl", "rb"))
vectorizer = pickle.load(open("data/processed/tfidf_vectorizer.pkl", "rb"))

# -------------------------------------------------------
# ROUTING MAP
# -------------------------------------------------------

routing_map = {

    "Billing and Payments": {
        "team": "Finance Team",
        "sla": "30 minutes"
    },

    "Technical Support": {
        "team": "Technical Support Team",
        "sla": "1 hour"
    },

    "IT Support": {
        "team": "IT Operations Team",
        "sla": "1 hour"
    },

    "Product Support": {
        "team": "Product Engineering Team",
        "sla": "2 hours"
    },

    "Returns and Exchanges": {
        "team": "Returns Team",
        "sla": "2 hours"
    },

    "Customer Service": {
        "team": "Customer Support Team",
        "sla": "4 hours"
    },

    "Sales and Pre-Sales": {
        "team": "Sales Team",
        "sla": "4 hours"
    },

    "General Inquiry": {
        "team": "General Support Team",
        "sla": "8 hours"
    },

    "Human Resources": {
        "team": "HR Team",
        "sla": "1 business day"
    },

    "Service Outages and Maintenance": {
        "team": "Infrastructure Team",
        "sla": "15 minutes"
    }
}


# -------------------------------------------------------
# ROUTING FUNCTION
# -------------------------------------------------------

def route_ticket(ticket_text):

    X = vectorizer.transform([ticket_text])

    category = category_model.predict(X)[0]
    priority = priority_model.predict(X)[0]

    # ------------------------------------
    # Prediction Confidence
    # ------------------------------------

    confidence = None
    top_predictions = []

    if hasattr(category_model, "predict_proba"):

        probs = category_model.predict_proba(X)[0]

        confidence = round(max(probs) * 100, 2)

        ranked = sorted(
            zip(category_model.classes_, probs),
            key=lambda x: x[1],
            reverse=True
        )

        top_predictions = [

            {
                "category": cat,
                "probability": round(prob * 100, 2)
            }

            for cat, prob in ranked[:3]

        ]

    # ------------------------------------
    # Risk Score
    # ------------------------------------

    risk_score = 20
    reasons = []

    if priority.lower() == "high":
        risk_score += 40
        reasons.append("High priority predicted")

    elif priority.lower() == "medium":
        risk_score += 20
        reasons.append("Medium priority predicted")

    else:
        risk_score += 5
        reasons.append("Low priority predicted")

    text = ticket_text.lower()

    urgent_keywords = [

        "urgent",
        "asap",
        "immediately",
        "critical",
        "blocked",
        "can't",
        "cannot",
        "failed",
        "down",
        "refund",
        "charged",
        "payment",
        "locked",
        "crash",
        "error"

    ]

    matched = []

    for word in urgent_keywords:

        if word in text:
            matched.append(word)
            risk_score += 5

    if matched:
        reasons.append(
            "Urgent keywords detected: " + ", ".join(matched)
        )

    # ------------------------------------
    # Category Weight
    # ------------------------------------

    category_weights = {

        "Billing and Payments": 15,
        "Returns and Exchanges": 15,
        "Technical Support": 15,
        "IT Support": 15,
        "Service Outages and Maintenance": 25,
        "Customer Service": 10,
        "General Inquiry": 5,
        "Product Support": 10,
        "Sales and Pre-Sales": 5,
        "Human Resources": 5

    }

    risk_score += category_weights.get(category, 5)

    risk_score = min(risk_score, 100)

    escalate = risk_score >= 80

    # ------------------------------------
    # Route
    # ------------------------------------

    route = routing_map.get(
        category,
        {
            "team": "General Support Team",
            "sla": "1 business day"
        }
    )

    # ------------------------------------
    # Final Output
    # ------------------------------------

    return {

        "ticket": ticket_text,

        "category": category,

        "priority": priority,

        "confidence": confidence,

        "top_predictions": top_predictions,

        "risk_score": risk_score,

        "assigned_team": route["team"],

        "sla": route["sla"],

        "escalate": escalate,

        "reason": reasons

    }


# -------------------------------------------------------
# TEST
# -------------------------------------------------------

if __name__ == "__main__":

    sample_ticket = """
    I was charged twice for my subscription.
    The payment failed initially and then my card was charged again.
    Please refund the extra amount immediately.
    """

    result = route_ticket(sample_ticket)

    print("\nFINAL ROUTING RESULT:\n")

    for key, value in result.items():
        print(f"{key}: {value}")