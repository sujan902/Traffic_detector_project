"""
What-If Simulation Engine Module for QueueLess.

Allows business admins and customers to simulate changes in active resources,
queue size, service speed, or arrival rate, calculating projected wait time reductions
and health state improvements.
"""

from typing import Dict, Any
from app.engines.queue_engine import (
    calculate_adjusted_wait,
    calculate_queue_health
)

def simulate_queue(
    current_people_waiting: int,
    current_active_resources: int,
    current_avg_service_time: float,
    simulated_people_waiting: int,
    simulated_active_resources: int,
    simulated_avg_service_time: float,
    expected_abandonment_rate: float = 0.05
) -> Dict[str, Any]:
    """
    Simulates queue operational changes.
    Computes before vs after wait times, percentage reduction, and health level transitions.
    """
    # Current baseline
    c_min, c_max, c_avg = calculate_adjusted_wait(
        people_ahead=current_people_waiting,
        avg_service_time=current_avg_service_time,
        active_resources=current_active_resources,
        expected_abandonment_rate=expected_abandonment_rate
    )
    c_health = calculate_queue_health(c_min)

    # Simulated scenario
    s_min, s_max, s_avg = calculate_adjusted_wait(
        people_ahead=simulated_people_waiting,
        avg_service_time=simulated_avg_service_time,
        active_resources=simulated_active_resources,
        expected_abandonment_rate=expected_abandonment_rate
    )
    s_health = calculate_queue_health(s_min)

    # Compute difference
    wait_diff_minutes = round(s_avg - c_avg, 1)
    
    if c_avg > 0:
        percentage_change = round(((s_avg - c_avg) / c_avg) * 100.0, 1)
    else:
        percentage_change = 0.0

    resource_delta = simulated_active_resources - current_active_resources
    people_delta = simulated_people_waiting - current_people_waiting
    service_time_delta = round(simulated_avg_service_time - current_avg_service_time, 1)

    summary_text = ""
    if percentage_change < 0:
        summary_text = f"Wait time reduced by {abs(percentage_change)}% ({abs(wait_diff_minutes)} min faster)."
    elif percentage_change > 0:
        summary_text = f"Wait time increased by {percentage_change}% (+{wait_diff_minutes} min longer)."
    else:
        summary_text = "No change in projected wait time."

    return {
        "baseline": {
            "people_waiting": current_people_waiting,
            "active_resources": current_active_resources,
            "avg_service_time": current_avg_service_time,
            "estimated_wait_range": f"{c_min}–{c_max} min",
            "estimated_wait_avg": c_avg,
            "health": c_health
        },
        "simulation": {
            "people_waiting": simulated_people_waiting,
            "active_resources": simulated_active_resources,
            "avg_service_time": simulated_avg_service_time,
            "estimated_wait_range": f"{s_min}–{s_max} min",
            "estimated_wait_avg": s_avg,
            "health": s_health
        },
        "impact": {
            "wait_difference_minutes": wait_diff_minutes,
            "percentage_change": percentage_change,
            "resource_delta": resource_delta,
            "people_delta": people_delta,
            "service_time_delta": service_time_delta,
            "is_improvement": percentage_change < 0,
            "summary": summary_text
        }
    }
