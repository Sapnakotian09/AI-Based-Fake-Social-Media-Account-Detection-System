import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models.account import AccountRecord
from app.schemas.account import AccountDetailResponse, RiskIndicator
from app.ml.similarity import compute_account_similarity

router = APIRouter(prefix="/accounts", tags=["Account Management"])

def record_to_schema(r: AccountRecord) -> AccountDetailResponse:
    try:
        inds_raw = json.loads(r.indicators_json or "[]")
        indicators = [RiskIndicator(**i) for i in inds_raw]
    except Exception:
        indicators = []
        
    return AccountDetailResponse(
        id=r.id,
        account_id=r.account_id,
        username_masked=r.username_masked,
        followers_count=r.followers_count,
        following_count=r.following_count,
        posts_count=r.posts_count,
        favourites_count=r.favourites_count,
        listed_count=r.listed_count,
        account_age_days=r.account_age_days,
        has_profile_image=r.has_profile_image,
        has_bio=r.has_bio,
        has_url=r.has_url,
        is_verified=r.is_verified,
        posting_frequency_per_day=r.posting_frequency_per_day or 0.0,
        avg_response_time_seconds=getattr(r, "avg_response_time_seconds", None),
        night_activity_percentage=getattr(r, "night_activity_percentage", None),
        message_similarity_rate=getattr(r, "message_similarity_rate", None),
        interaction_reciprocity_rate=getattr(r, "interaction_reciprocity_rate", None),
        risk_score=r.risk_score,
        risk_category=r.risk_category,
        confidence_score=r.confidence_score,
        indicators=indicators,
        cluster_id=r.cluster_id,
        review_status=r.review_status,
        moderator_notes=r.moderator_notes,
        created_at=r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else ""
    )

@router.get("", response_model=List[AccountDetailResponse])
def get_accounts(
    risk_category: Optional[str] = Query(None, description="Filter: LOW, MEDIUM, HIGH, CRITICAL"),
    review_status: Optional[str] = Query(None, description="Filter: PENDING, REVIEWED, ESCALATED, FALSE_POSITIVE"),
    search: Optional[str] = Query(None, description="Search masked username or account ID"),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    query = db.query(AccountRecord)
    
    if risk_category:
        query = query.filter(AccountRecord.risk_category == risk_category.upper())
    if review_status:
        query = query.filter(AccountRecord.review_status == review_status.upper())
    if search:
        s = f"%{search}%"
        query = query.filter((AccountRecord.username_masked.ilike(s)) | (AccountRecord.account_id.ilike(s)))
        
    records = query.order_by(desc(AccountRecord.risk_score)).limit(limit).all()
    return [record_to_schema(r) for r in records]

@router.get("/{account_id}")
def get_account_detail(
    account_id: str,
    db: Session = Depends(get_db)
):
    record = db.query(AccountRecord).filter(AccountRecord.account_id == account_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Account not found.")
        
    # Find top 3 most similar accounts in database (Feature 3 & 6)
    all_other_records = db.query(AccountRecord).filter(AccountRecord.account_id != account_id).limit(60).all()
    target_dict = {
        "account_id": record.account_id,
        "followers_count": record.followers_count,
        "following_count": record.following_count,
        "posts_count": record.posts_count,
        "favourites_count": record.favourites_count,
        "listed_count": record.listed_count,
        "account_age_days": record.account_age_days,
        "has_profile_image": record.has_profile_image,
        "has_bio": record.has_bio,
        "has_url": record.has_url,
        "is_verified": record.is_verified,
        "bio_text": record.bio_text_masked or ""
    }
    
    similar_matches = []
    for other in all_other_records:
        other_dict = {
            "account_id": other.account_id,
            "followers_count": other.followers_count,
            "following_count": other.following_count,
            "posts_count": other.posts_count,
            "favourites_count": other.favourites_count,
            "listed_count": other.listed_count,
            "account_age_days": other.account_age_days,
            "has_profile_image": other.has_profile_image,
            "has_bio": other.has_bio,
            "has_url": other.has_url,
            "is_verified": other.is_verified,
            "bio_text": other.bio_text_masked or ""
        }
        sim, reasons = compute_account_similarity(target_dict, other_dict)
        if sim > 0.65:
            similar_matches.append({
                "account_id": other.account_id,
                "username_masked": other.username_masked,
                "similarity_score": sim,
                "risk_category": other.risk_category,
                "reasons": reasons
            })
            
    similar_matches.sort(key=lambda x: x["similarity_score"], reverse=True)
    
    return {
        "account": record_to_schema(record),
        "similar_accounts": similar_matches[:5],
        "ethical_note": "Similarity indicates pattern alignment, not conclusive proof of coordinated bot ownership."
    }
