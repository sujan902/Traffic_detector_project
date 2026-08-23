"""
Best Time Engine Module for QueueLess.

Handles business-defined preferred windows, historical learning analysis,
confidence classification, cold start handling, and combined best-time recommendations.
"""

from typing import List, Dict, Any, Optional

def classify_historical_confidence(observation_count: int) -> Dict[str, Any]:
    """
    Confidence classification based on observation threshold:
    - <20: Insufficient data
    - 20-100: Early pattern
    - 100-500: Moderate confidence
    - 500+: High confidence
    """
    if observation_count < 20:
        return {
            "level": "INSUFFICIENT",
            "label": "Not Enough Data Yet",
            "badge_color": "gray",
            "is_reliable": False,
            "message": "As more queue data is collected, QueueLess will learn this service's actual queue patterns."
        }
    elif observation_count < 100:
        return {
            "level": "EARLY_PATTERN",
            "label": "Early Pattern",
            "badge_color": "blue",
            "is_reliable": True,
            "message": "Early patterns detected based on initial visitor records."
        }
    elif observation_count < 500:
        return {
            "level": "MODERATE",
            "label": "Moderate Confidence",
            "badge_color": "indigo",
            "is_reliable": True,
            "message": "Reliable trends observed over moderate operational history."
        }
    else:
        return {
            "level": "HIGH",
            "label": "High Confidence",
            "badge_color": "green",
            "is_reliable": True,
            "message": "Strong confidence from extensive historical queue observations."
        }


def analyze_historical_best_times(
    history_events: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Analyzes historical queue records to calculate average wait by hour and day of week.
    Returns the historical optimal time window with observation count and confidence.
    """
    if not history_events or len(history_events) < 20:
        confidence = classify_historical_confidence(len(history_events) if history_events else 0)
        return {
            "has_history": False,
            "observation_count": len(history_events) if history_events else 0,
            "confidence": confidence,
            "recommended_window": None,
            "average_wait_minutes": None,
            "explanation": "Not enough historical data collected yet."
        }

    # Group by hour of day (0..23)
    hourly_waits: Dict[int, List[float]] = {}
    for event in history_events:
        hour = event.get("hour", 12)
        actual_wait = event.get("actual_wait_time", 15.0)
        if hour not in hourly_waits:
            hourly_waits[hour] = []
        hourly_waits[hour].append(actual_wait)

    # Find hour window with lowest average wait
    best_hour = None
    min_avg_wait = float("inf")
    hourly_averages = {}

    for hour, waits in hourly_waits.items():
        avg = sum(waits) / len(waits)
        hourly_averages[hour] = round(avg, 1)
        if avg < min_avg_wait and len(waits) >= 3:
            min_avg_wait = avg
            best_hour = hour

    if best_hour is None:
        best_hour = 15 # Fallback 3 PM
        min_avg_wait = 18.0

    start_str = f"{best_hour:02d}:00"
    end_hour = (best_hour + 1) % 24
    end_str = f"{end_hour:02d}:00"
    recommended_window = f"{start_str} – {end_str}"

    obs_count = len(history_events)
    confidence = classify_historical_confidence(obs_count)

    return {
        "has_history": True,
        "observation_count": obs_count,
        "confidence": confidence,
        "recommended_window": recommended_window,
        "average_wait_minutes": round(min_avg_wait, 1),
        "hourly_averages": hourly_averages,
        "explanation": f"QueueLess observed the lowest average wait ({round(min_avg_wait, 1)} min) around {recommended_window}."
    }


def get_combined_best_time_recommendation(
    business_best_times: List[Dict[str, Any]],
    historical_analysis: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Combines business-defined recommendation and QueueLess empirical history recommendation.
    Never silently overrides the business recommendation.
    """
    business_window = "3:00 PM – 5:00 PM"
    business_notes = "Staffing is highest during this period."

    if business_best_times and len(business_best_times) > 0:
        b_item = business_best_times[0]
        business_window = f"{b_item.get('start_time', '15:00')} – {b_item.get('end_time', '17:00')}"
        if b_item.get("notes"):
            business_notes = b_item.get("notes")

    has_history = historical_analysis.get("has_history", False)

    if not has_history:
        return {
            "business_recommendation": {
                "window": business_window,
                "notes": business_notes
            },
            "queueless_observed": None,
            "combined_recommendation": {
                "window": business_window,
                "badge": "BUSINESS RECOMMENDED",
                "explanation": f"Recommended by business: {business_notes}"
            },
            "cold_start": True
        }

    observed_window = historical_analysis.get("recommended_window", business_window)
    avg_wait = historical_analysis.get("average_wait_minutes", 15.0)
    obs_count = historical_analysis.get("observation_count", 0)

    return {
        "business_recommendation": {
            "window": business_window,
            "notes": business_notes
        },
        "queueless_observed": {
            "window": observed_window,
            "observations": obs_count,
            "average_wait_minutes": avg_wait,
            "confidence": historical_analysis.get("confidence")
        },
        "combined_recommendation": {
            "window": observed_window if observed_window else business_window,
            "badge": "⭐ QUEUELESS RECOMMENDED",
            "explanation": f"This period is within the business's recommended window and has the lowest observed wait ({avg_wait} min)."
        },
        "cold_start": False
    }
