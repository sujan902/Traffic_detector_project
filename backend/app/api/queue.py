from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
from app.schemas.schemas import QueueEstimateRequest, SimulationRequest
from app.api.deps import get_db_store
from app.engines.queue_engine import (
    calculate_adjusted_wait,
    calculate_queue_health,
    recommend_wait_action,
    explain_wait_breakdown
)
from app.engines.best_time_engine import (
    analyze_historical_best_times,
    get_combined_best_time_recommendation
)
from app.engines.simulation_engine import simulate_queue
from app.engines.analytics_engine import calculate_business_analytics

router = APIRouter(prefix="/api/queue", tags=["Queue Intelligence Engine"])

@router.post("/estimate")
def estimate_queue_wait(payload: QueueEstimateRequest):
    min_wait, max_wait, avg_wait = calculate_adjusted_wait(
        people_ahead=payload.people_ahead,
        avg_service_time=payload.avg_service_time,
        active_resources=payload.active_resources
    )
    health = calculate_queue_health(min_wait)
    explain = explain_wait_breakdown(
        people_ahead=payload.people_ahead,
        avg_service_time=payload.avg_service_time,
        active_resources=payload.active_resources
    )

    result = {
        "estimated_wait_range": f"{min_wait}–{max_wait} min",
        "estimated_wait_min": min_wait,
        "estimated_wait_max": max_wait,
        "estimated_wait_avg": avg_wait,
        "queue_health": health,
        "breakdown": explain
    }

    if payload.available_time_minutes is not None:
        rec = recommend_wait_action(
            available_time_minutes=payload.available_time_minutes,
            estimated_wait_min=min_wait,
            estimated_wait_max=max_wait
        )
        result["recommendation"] = rec

    return result

@router.post("/simulate")
def run_queue_simulation(payload: SimulationRequest):
    res = simulate_queue(
        current_people_waiting=payload.current_people_waiting,
        current_active_resources=payload.current_active_resources,
        current_avg_service_time=payload.current_avg_service_time,
        simulated_people_waiting=payload.simulated_people_waiting,
        simulated_active_resources=payload.simulated_active_resources,
        simulated_avg_service_time=payload.simulated_avg_service_time
    )
    return res

@router.get("/best-times")
def get_service_best_times(service_id: str, store=Depends(get_db_store)):
    business_best_times = [bt for bt in store.get("business_best_times", []) if bt.get("service_id") == service_id]
    history_events = [h for h in store.get("queue_history", []) if h.get("service_id") == service_id]

    hist_analysis = analyze_historical_best_times(history_events)
    combined = get_combined_best_time_recommendation(business_best_times, hist_analysis)
    
    return combined

@router.get("/analytics")
def get_queue_analytics(service_id: Optional[str] = None, store=Depends(get_db_store)):
    history_events = store.get("queue_history", [])
    if service_id:
        history_events = [h for h in history_events if h.get("service_id") == service_id]

    analytics = calculate_business_analytics(history_events, store.get("queue_events", []))
    return analytics
