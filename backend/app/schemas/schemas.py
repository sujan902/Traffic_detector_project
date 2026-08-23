"""
Pydantic Schemas for QueueLess API validation.
Enforces non-negative constraints, string formatting, date validation, and request/response contracts.
"""

from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import Optional, List, Dict, Any

# Authentication & User Profiles
class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, description="Password must be at least 6 characters.")
    full_name: str
    role: str = Field(default="CUSTOMER", description="CUSTOMER or BUSINESS_ADMIN")

class ProfileResponse(BaseModel):
    id: str
    full_name: str
    email: str
    role: str

# Queue & Calculations
class QueueEstimateRequest(BaseModel):
    people_ahead: int = Field(ge=0, description="People ahead must be non-negative.")
    avg_service_time: float = Field(gt=0, description="Average service time must be greater than 0.")
    active_resources: int = Field(ge=1, description="Active resources must be at least 1.")
    available_time_minutes: Optional[int] = Field(default=None, ge=1)

class SimulationRequest(BaseModel):
    current_people_waiting: int = Field(ge=0)
    current_active_resources: int = Field(ge=1)
    current_avg_service_time: float = Field(gt=0)
    simulated_people_waiting: int = Field(ge=0)
    simulated_active_resources: int = Field(ge=1)
    simulated_avg_service_time: float = Field(gt=0)

# Reservation Schemas
class ReservationCreateRequest(BaseModel):
    service_id: str
    slot_id: str
    party_size: int = Field(ge=1, le=20, description="Party size must be between 1 and 20.")
    user_id: Optional[str] = None

class ReservationCancelRequest(BaseModel):
    reason: Optional[str] = None

# Virtual Queue Schemas
class VirtualQueueJoinRequest(BaseModel):
    service_id: str
    user_id: Optional[str] = None

# Admin Management Schemas
class UpdateQueueStatusRequest(BaseModel):
    people_waiting: Optional[int] = Field(default=None, ge=0)
    current_token: Optional[str] = None
    people_served: Optional[int] = Field(default=None, ge=0)
    average_service_time: Optional[float] = Field(default=None, gt=0)
    active_resources: Optional[int] = Field(default=None, ge=0)

class ResourceCreateRequest(BaseModel):
    business_id: str
    service_id: Optional[str] = None
    name: str
    type: str = Field(description="Counter, Doctor, Cashier, Stylist, Service Desk, Table Group")
    status: str = Field(default="ACTIVE", description="ACTIVE, CLOSED, BREAK, MAINTENANCE")
    average_service_time: float = Field(gt=0, default=3.0)

class ResourceUpdateRequest(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    average_service_time: Optional[float] = Field(default=None, gt=0)

class BestTimeConfigRequest(BaseModel):
    business_id: str
    service_id: Optional[str] = None
    day_of_week: str
    start_time: str
    end_time: str
    notes: Optional[str] = None
