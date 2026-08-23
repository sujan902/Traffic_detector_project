"""
Queue Engine Module for QueueLess.

Handles base wait calculations, explainable wait breakdowns, adjusted wait ranges,
queue health classification, and wait/no-wait recommendations.
"""

import math
from typing import Dict, Any, Tuple

def calculate_base_wait(people_ahead: int, avg_service_time: float, active_resources: int) -> float:
    """
    Base formula:
    (People Ahead * Average Service Time) / Active Resources
    Returns time in minutes (float).
    """
    if active_resources <= 0:
        # If no resources are active, base wait is effectively infinite/capped high
        return float(people_ahead * avg_service_time)
    
    if people_ahead <= 0:
        return 0.0

    return (people_ahead * avg_service_time) / active_resources


def calculate_adjusted_wait(
    people_ahead: int,
    avg_service_time: float,
    active_resources: int,
    resource_efficiency: float = 1.0,
    expected_abandonment_rate: float = 0.05,
    queue_growth_rate: float = 0.0
) -> Tuple[int, int, float]:
    """
    Computes an explainable wait range (min_wait, max_wait) and expected wait (avg).
    
    Considers:
    - Effective resources = active_resources * resource_efficiency
    - Expected dropouts/abandonments = people_ahead * expected_abandonment_rate
    """
    if people_ahead <= 0:
        return 0, 0, 0.0

    effective_resources = max(0.5, active_resources * resource_efficiency)
    effective_people = max(0, people_ahead * (1.0 - expected_abandonment_rate))

    expected_wait = (effective_people * avg_service_time) / effective_resources

    # Uncertainty factor increases with queue length and service time variation
    uncertainty_factor = 0.15 + (0.05 if people_ahead > 20 else 0.0)
    
    min_wait = int(math.floor(expected_wait * (1.0 - uncertainty_factor)))
    max_wait = int(math.ceil(expected_wait * (1.0 + uncertainty_factor)))

    # Ensure min_wait is non-negative and max_wait > min_wait
    min_wait = max(0, min_wait)
    max_wait = max(min_wait + 2, max_wait)

    return min_wait, max_wait, round(expected_wait, 1)


def calculate_queue_health(estimated_wait_min: float) -> Dict[str, str]:
    """
    Categorizes queue health into:
    - LOW: 0 - 20 min (🟢)
    - MODERATE: 20 - 60 min (🟡)
    - HIGH: 60 - 120 min (🟠)
    - CRITICAL: 120+ min (🔴)
    """
    if estimated_wait_min < 20:
        return {
            "level": "LOW",
            "label": "Low Wait",
            "color": "green",
            "hex": "#10B981",
            "icon": "🟢",
            "description": "Short line, moving quickly."
        }
    elif estimated_wait_min < 60:
        return {
            "level": "MODERATE",
            "label": "Moderate Wait",
            "color": "yellow",
            "hex": "#F59E0B",
            "icon": "🟡",
            "description": "Standard wait time expected."
        }
    elif estimated_wait_min < 120:
        return {
            "level": "HIGH",
            "label": "High Wait",
            "color": "orange",
            "hex": "#F97316",
            "icon": "🟠",
            "description": "Longer than usual queue."
        }
    else:
        return {
            "level": "CRITICAL",
            "label": "Critical Wait",
            "color": "red",
            "hex": "#EF4444",
            "icon": "🔴",
            "description": "Severely delayed queue."
        }


def recommend_wait_action(available_time_minutes: int, estimated_wait_min: int, estimated_wait_max: int) -> Dict[str, Any]:
    """
    Compares user available time against estimated wait range to recommend action.
    Returns: WAIT (recommend) or DON'T WAIT (recommend returning later).
    """
    avg_estimated_wait = (estimated_wait_min + estimated_wait_max) / 2.0

    if available_time_minutes >= estimated_wait_max:
        return {
            "action": "WAIT",
            "recommendation": "🟢 WAIT NOW",
            "suitable": True,
            "reasoning": f"You have {available_time_minutes} minutes available, which is comfortably above the estimated wait of {estimated_wait_min}–{estimated_wait_max} minutes.",
            "suggestion": "You will easily finish within your available time frame."
        }
    elif available_time_minutes >= estimated_wait_min:
        return {
            "action": "WAIT_TIGHT",
            "recommendation": "🟡 WAIT WITH CAUTION",
            "suitable": True,
            "reasoning": f"Your available time ({available_time_minutes} min) is within the estimated wait range of {estimated_wait_min}–{estimated_wait_max} minutes.",
            "suggestion": "You might finish just in time, but consider joining the virtual queue if available."
        }
    else:
        return {
            "action": "DONT_WAIT",
            "recommendation": "🔴 DON'T WAIT NOW",
            "suitable": False,
            "reasoning": f"You have only {available_time_minutes} minutes available, but estimated wait is {estimated_wait_min}–{estimated_wait_max} minutes.",
            "suggestion": "You are unlikely to finish in time. We recommend booking a reservation or returning during off-peak hours."
        }


def explain_wait_breakdown(
    people_ahead: int,
    avg_service_time: float,
    active_resources: int,
    abandonment_rate: float = 0.05
) -> Dict[str, Any]:
    """
    Formulates a step-by-step visual breakdown of the wait time estimate.
    """
    base_people_impact = round(people_ahead * avg_service_time, 1)
    resource_mitigation = round(base_people_impact - (base_people_impact / max(1, active_resources)), 1)
    abandonment_reduction = round((people_ahead * abandonment_rate * avg_service_time) / max(1, active_resources), 1)

    effective_resources = max(1, active_resources)
    final_estimate = max(0, round(((people_ahead * (1 - abandonment_rate)) * avg_service_time) / effective_resources, 1))

    breakdown_steps = [
        {"factor": f"{people_ahead} people ahead", "impact": f"+{base_people_impact} min"},
        {"factor": f"{active_resources} active resource(s)", "impact": f"-{resource_mitigation} min"},
        {"factor": "Expected dropouts", "impact": f"-{abandonment_reduction} min"}
    ]

    return {
        "final_estimate_min": final_estimate,
        "breakdown": breakdown_steps,
        "summary": f"Estimated ~{int(final_estimate)} min total wait"
    }
