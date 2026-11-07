from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class RiskIndicator(BaseModel):
    title: str
    impact: str           # "HIGH_RISK", "MEDIUM_RISK", "LOW_RISK", "LEGITIMATE"
    score_delta: float    # Contribution points
    description: str

class AccountAnalysisRequest(BaseModel):
    username: Optional[str] = Field(None, description="Username (will be automatically masked for privacy)")
    followers_count: int = Field(..., ge=0, description="Follower count")
    following_count: int = Field(..., ge=0, description="Following count")
    posts_count: int = Field(..., ge=0, description="Total posts or status count")
    favourites_count: Optional[int] = Field(0, ge=0, description="Total likes/favorites given")
    listed_count: Optional[int] = Field(0, ge=0, description="Number of public lists containing user")
    account_age_days: Optional[int] = Field(365, ge=1, description="Account age in days")
    has_profile_image: Optional[bool] = Field(True, description="Custom avatar uploaded")
    has_bio: Optional[bool] = Field(True, description="Bio description present")
    has_url: Optional[bool] = Field(False, description="External URL in profile")
    is_verified: Optional[bool] = Field(False, description="Verified checkmark")
    posting_frequency_per_day: Optional[float] = Field(None, ge=0.0, description="Average posts per day")
    bio_text: Optional[str] = Field(None, description="Profile bio text for similarity analysis (names masked)")
    # Behavioral and temporal telemetry signals (Anti-Bot / Human Verification)
    avg_response_time_seconds: Optional[float] = Field(None, ge=0.0, description="Average response time in seconds (bot latency signal)")
    night_activity_percentage: Optional[float] = Field(None, ge=0.0, le=100.0, description="Percentage of activity during sleep hours 12AM-6AM")
    message_similarity_rate: Optional[float] = Field(None, ge=0.0, le=1.0, description="Repetition rate across sent messages (0.0=diverse to 1.0=identical)")
    interaction_reciprocity_rate: Optional[float] = Field(None, ge=0.0, le=1.0, description="Ratio of outbound messages that received replies")

class AccountAnalysisResponse(BaseModel):
    account_id: str
    username_masked: str
    risk_score: float             # Calibrated 0.0 to 100.0
    risk_category: str            # LOW, MEDIUM, HIGH, CRITICAL
    confidence_score: float       # 0.0 to 1.0 (prediction certainty)
    indicators: List[RiskIndicator]
    cluster_id: Optional[str] = None
    similar_accounts_count: int = 0
    ethical_disclaimer: str = "A risk score is an anomaly signal, not definitive proof of an inauthentic account. Final decision rests with human moderators."

class AccountDetailResponse(BaseModel):
    id: int
    account_id: str
    username_masked: str
    followers_count: int
    following_count: int
    posts_count: int
    favourites_count: int
    listed_count: int
    account_age_days: int
    has_profile_image: bool
    has_bio: bool
    has_url: bool
    is_verified: bool
    posting_frequency_per_day: float
    avg_response_time_seconds: Optional[float] = None
    night_activity_percentage: Optional[float] = None
    message_similarity_rate: Optional[float] = None
    interaction_reciprocity_rate: Optional[float] = None
    risk_score: float
    risk_category: str
    confidence_score: float
    indicators: List[RiskIndicator]
    cluster_id: Optional[str]
    review_status: str
    moderator_notes: Optional[str]
    created_at: str

class ReviewUpdateRequest(BaseModel):
    review_status: str = Field(..., pattern="^(PENDING|REVIEWED|ESCALATED|FALSE_POSITIVE)$")
    moderator_notes: Optional[str] = None

class NetworkNode(BaseModel):
    id: str
    label: str
    risk_score: float
    risk_category: str
    cluster_id: str
    followers: int
    following: int

class NetworkEdge(BaseModel):
    source: str
    target: str
    similarity: float
    reason: str

class NetworkGraphResponse(BaseModel):
    nodes: List[NetworkNode]
    edges: List[NetworkEdge]
    total_clusters: int
    largest_cluster_size: int

class DashboardStatsResponse(BaseModel):
    total_analyzed: int
    pending_review: int
    high_risk_count: int
    suspicious_clusters: int
    false_positives_prevented: int
    risk_distribution: Dict[str, int]
    recent_activity: List[AccountDetailResponse]
