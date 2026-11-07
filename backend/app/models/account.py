import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from app.database import Base

class AccountRecord(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(String(64), unique=True, index=True)
    username_masked = Column(String(128), index=True)  # Masked e.g. @us***45 for PII privacy
    
    # Numerical profile attributes
    followers_count = Column(Integer, default=0)
    following_count = Column(Integer, default=0)
    posts_count = Column(Integer, default=0)
    favourites_count = Column(Integer, default=0)
    listed_count = Column(Integer, default=0)
    account_age_days = Column(Integer, default=30)
    
    # Completeness and activity signals
    has_profile_image = Column(Boolean, default=True)
    has_bio = Column(Boolean, default=True)
    has_url = Column(Boolean, default=False)
    is_verified = Column(Boolean, default=False)
    posting_frequency_per_day = Column(Float, default=0.0)
    bio_text_masked = Column(Text, nullable=True)
    
    # Behavioral and temporal anti-bot signals
    avg_response_time_seconds = Column(Float, nullable=True)
    night_activity_percentage = Column(Float, nullable=True)
    message_similarity_rate = Column(Float, nullable=True)
    interaction_reciprocity_rate = Column(Float, nullable=True)
    
    # ML Prediction and Risk Analysis
    risk_score = Column(Float, default=0.0)          # Calibrated 0.0 to 100.0
    risk_category = Column(String(32), default="LOW")  # LOW, MEDIUM, HIGH, CRITICAL
    confidence_score = Column(Float, default=0.0)      # Model prediction certainty (0.0 - 1.0)
    indicators_json = Column(Text, default="[]")       # JSON array of explanatory indicators
    cluster_id = Column(String(64), nullable=True)     # Identified coordinated bot-farm cluster
    
    # Moderator Review Workflow (Human-in-the-Loop)
    review_status = Column(String(32), default="PENDING")  # PENDING, REVIEWED, ESCALATED, FALSE_POSITIVE
    moderator_notes = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    # Audit timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


class ReviewAuditLog(Base):
    __tablename__ = "review_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(String(64), index=True)
    previous_status = Column(String(32))
    new_status = Column(String(32))
    moderator_notes = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
