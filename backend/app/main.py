from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.auth import router as auth_router
from app.api.services import router as services_router
from app.api.queue import router as queue_router
from app.api.reservations import router as reservations_router
from app.api.virtual_queue import router as virtual_queue_router
from app.api.admin import router as admin_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="QueueLess - Universal Queue Intelligence, Reservation & Decision Platform",
    version="1.0.0"
)

# Configure CORS
origins = settings.CORS_ORIGINS.split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for dev/demo simplicity
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router)
app.include_router(services_router)
app.include_router(queue_router)
app.include_router(reservations_router)
app.include_router(virtual_queue_router)
app.include_router(admin_router)

@app.get("/")
def root():
    return {
        "platform": "QueueLess",
        "tagline": "Don't just wait. Know when to wait.",
        "status": "online",
        "docs": "/docs"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
