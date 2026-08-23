from fastapi import APIRouter, HTTPException, Depends, status
from app.schemas.schemas import UserLoginRequest, UserRegisterRequest, ProfileResponse
from app.core.security import create_access_token, decode_access_token, security_bearer
from app.api.deps import get_db_store
import uuid

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/login")
def login(payload: UserLoginRequest, store=Depends(get_db_store)):
    profiles = store.get("profiles", [])
    user = next((p for p in profiles if p["email"].lower() == payload.email.lower()), None)
    
    if not user:
        # Auto-provision or default demo credential fallback
        if payload.email == "admin@beanbrew.demo" and payload.password == "DemoPassword123!":
            user = {
                "id": "00000000-0000-0000-0000-000000000001",
                "full_name": "Bean & Brew Manager",
                "email": "admin@beanbrew.demo",
                "role": "BUSINESS_ADMIN"
            }
        else:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token({"sub": user["id"], "role": user["role"], "email": user["email"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/register")
def register(payload: UserRegisterRequest, store=Depends(get_db_store)):
    profiles = store.get("profiles", [])
    if any(p["email"].lower() == payload.email.lower() for p in profiles):
        raise HTTPException(status_code=400, detail="User with this email already exists.")

    new_user = {
        "id": str(uuid.uuid4()),
        "full_name": payload.full_name,
        "email": payload.email,
        "role": payload.role if payload.role in ["CUSTOMER", "BUSINESS_ADMIN"] else "CUSTOMER"
    }
    profiles.append(new_user)
    
    token = create_access_token({"sub": new_user["id"], "role": new_user["role"], "email": new_user["email"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": new_user
    }

@router.get("/profile")
def get_profile(credentials=Depends(security_bearer), store=Depends(get_db_store)):
    if not credentials:
        # Default guest/customer fallback profile for seamless experience
        return {
            "id": "00000000-0000-0000-0000-000000000002",
            "full_name": "Alex Johnson",
            "email": "alex@customer.demo",
            "role": "CUSTOMER"
        }
    
    payload = decode_access_token(credentials.credentials)
    user_id = payload.get("sub")
    profiles = store.get("profiles", [])
    user = next((p for p in profiles if p["id"] == user_id), None)
    if not user:
        return {
            "id": user_id,
            "full_name": payload.get("email", "User").split("@")[0].capitalize(),
            "email": payload.get("email"),
            "role": payload.get("role", "CUSTOMER")
        }
    return user
