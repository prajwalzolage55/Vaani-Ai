"""
SaaS Plan & Quota Definitions for VaaniAI.
Defines subscription tiers and daily AI pronunciation check limits.
"""

PLANS = {
    "free": {
        "id": "free",
        "name": "Free Starter",
        "price_monthly_usd": 0,
        "price_monthly_inr": 0,
        "daily_ai_limit": 10,
        "description": "Ideal for trying classical Sanskrit & Hindi phonetics.",
        "features": [
            "10 live AI pronunciation checks per day",
            "Unlimited sample demo evaluations",
            "Full Sanskrit Varṇamālā & Sthāna mouth diagram",
            "Personal growth dashboard & streak tracking",
        ],
    },
    "pro": {
        "id": "pro",
        "name": "Pro Scholar",
        "price_monthly_usd": 5,
        "price_monthly_inr": 299,
        "daily_ai_limit": 500,
        "description": "Built for daily shloka practice, students, and serious learners.",
        "features": [
            "500 live AI pronunciation checks per day",
            "Full 3-pass Free Mode shloka & mantra diagnostics",
            "Complete Pāṇinian varga error analytics",
            "Priority AI model fallback",
        ],
    },
    "institution": {
        "id": "institution",
        "name": "Gurukula / Institution",
        "price_monthly_usd": 25,
        "price_monthly_inr": 1999,
        "daily_ai_limit": 5000,
        "description": "For Sanskrit schools, universities, and cohort teachers.",
        "features": [
            "5,000 live AI pronunciation checks per day",
            "All Pro Scholar analytics & Free Mode features",
            "Classroom onboarding support",
        ],
    },
}


def get_plan_info(plan_id: str) -> dict:
    """Return plan configuration, defaulting safely to 'free'."""
    key = (plan_id or "free").lower().strip()
    return PLANS.get(key, PLANS["free"])


def list_plans() -> list[dict]:
    """Return ordered list of all plans for pricing display."""
    return [PLANS["free"], PLANS["pro"], PLANS["institution"]]
