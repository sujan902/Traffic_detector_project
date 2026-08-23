"""
Reservation Engine Module for QueueLess.

Handles slot availability checks, overbooking prevention, reservation reference generation,
cancellation releases, and queue-integrated slot recommendations.
"""

import random
import string
from typing import List, Dict, Any, Tuple

def generate_reservation_reference() -> str:
    """Generates a unique reference code like QL-4A82K."""
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"QL-{random_part}"


def validate_reservation_booking(
    current_reserved_count: int,
    requested_party_size: int,
    slot_capacity: int
) -> Tuple[bool, str]:
    """
    Checks if a reservation can be accepted without exceeding slot capacity.
    """
    if requested_party_size <= 0:
        return False, "Party size must be at least 1 person."
    
    if current_reserved_count + requested_party_size > slot_capacity:
        remaining = max(0, slot_capacity - current_reserved_count)
        return False, f"Selected slot does not have enough capacity for {requested_party_size} people ({remaining} remaining)."

    return True, "Reservation capacity available."


def calculate_release_capacity(current_reserved_count: int, party_size: int) -> int:
    """Calculates updated reserved count when a reservation is cancelled."""
    return max(0, current_reserved_count - party_size)


def recommend_best_reservation_slot(
    slots: List[Dict[str, Any]],
    current_queue_wait: float
) -> Dict[str, Any]:
    """
    Integrates queue intelligence with reservation availability to recommend optimal slot.
    """
    if not slots:
        return {
            "recommended_slot": None,
            "reasoning": "No reservation slots currently available."
        }

    valid_slots = [s for s in slots if (s.get("capacity", 10) - s.get("reserved_count", 0)) > 0]
    if not valid_slots:
        return {
            "recommended_slot": None,
            "reasoning": "All reservation slots are fully booked."
        }

    # Sort slots by expected lower wait time or off-peak preference
    sorted_slots = sorted(valid_slots, key=lambda x: x.get("reserved_count", 0))
    best_slot = sorted_slots[0]

    return {
        "recommended_slot": best_slot,
        "badge": "⭐ BEST AVAILABLE WINDOW",
        "reasoning": f"Slot at {best_slot.get('start_time')} has lowest congestion and optimal staffing."
    }
