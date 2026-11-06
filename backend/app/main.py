from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import engine, Base, SessionLocal, init_db
from app.routers import (
    analysis_router,
    accounts_router,
    review_router,
    network_router,
    stats_router
)
from app.utils.sample_data import seed_demo_accounts_if_empty

# Ensure tables are created immediately
init_db()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create tables and seed initial demo dataset if empty
    print("[Startup] Initializing database tables...")
    init_db()
    db = SessionLocal()
    try:
        seed_demo_accounts_if_empty(db)
    finally:
        db.close()
    yield
    print("[Shutdown] Cleaning up resources...")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="PS-06: AI-Based Fake Social Media Account Detection System - TrustShield AI Backend Engine",
    lifespan=lifespan
)

# CORS Middleware (Allows frontend on localhost:5173 or other ports)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers under /api
app.include_router(stats_router, prefix=settings.API_V1_PREFIX)
app.include_router(analysis_router, prefix=settings.API_V1_PREFIX)
app.include_router(accounts_router, prefix=settings.API_V1_PREFIX)
app.include_router(review_router, prefix=settings.API_V1_PREFIX)
app.include_router(network_router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {
        "system": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "online",
        "problem_statement": "PS-06 (AI-Based Fake Social Media Account Detection System)",
        "docs_url": "/docs",
        "api_prefix": settings.API_V1_PREFIX
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "ml_engine": "operational",
        "version": settings.APP_VERSION
    }
