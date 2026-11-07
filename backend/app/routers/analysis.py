import io
import json
import uuid
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.account import AccountRecord
from app.schemas.account import (
    AccountAnalysisRequest, 
    AccountAnalysisResponse, 
    RiskIndicator
)
from app.ml.predictor import predictor
from app.ml.explainer import generate_risk_indicators
from app.utils.privacy import mask_username, generate_anonymized_id, redact_sensitive_bio

router = APIRouter(prefix="/analyze", tags=["Account Analysis"])

@router.post("", response_model=AccountAnalysisResponse)
def analyze_single_account(
    req: AccountAnalysisRequest, 
    db: Session = Depends(get_db)
):
    """
    Analyzes an account using permitted profile details and activity pacing metrics.
    Masks personal information, predicts calibrated risk score, generates explainable indicators,
    and logs record into the database for moderator review.
    """
    account_dict = req.model_dump()
    
    # 1. Privacy Protection (Constraint 3)
    masked_user = mask_username(req.username)
    anon_id = generate_anonymized_id(req.username or str(uuid.uuid4()))
    redacted_bio = redact_sensitive_bio(req.bio_text or "")
    
    # 2. Risk Prediction (Constraint 2: Calibrated Anomaly Score)
    risk_score, risk_category, confidence = predictor.predict_risk(account_dict)
    
    # 3. Explainability Indicators (Feature 5 & 8)
    indicators = generate_risk_indicators(account_dict, risk_score)
    
    # 4. Save to Database for Moderator Queue
    # Check if account already analyzed
    existing = db.query(AccountRecord).filter(AccountRecord.account_id == anon_id).first()
    if existing:
        record = existing
        record.followers_count = req.followers_count
        record.following_count = req.following_count
        record.posts_count = req.posts_count
        record.favourites_count = req.favourites_count or 0
        record.listed_count = req.listed_count or 0
        record.account_age_days = req.account_age_days or 365
        record.avg_response_time_seconds = req.avg_response_time_seconds
        record.night_activity_percentage = req.night_activity_percentage
        record.message_similarity_rate = req.message_similarity_rate
        record.interaction_reciprocity_rate = req.interaction_reciprocity_rate
        record.risk_score = risk_score
        record.risk_category = risk_category
        record.confidence_score = confidence
        record.indicators_json = json.dumps([i.dict() for i in indicators])
    else:
        record = AccountRecord(
            account_id=anon_id,
            username_masked=masked_user,
            followers_count=req.followers_count,
            following_count=req.following_count,
            posts_count=req.posts_count,
            favourites_count=req.favourites_count or 0,
            listed_count=req.listed_count or 0,
            account_age_days=req.account_age_days or 365,
            has_profile_image=req.has_profile_image,
            has_bio=req.has_bio,
            has_url=req.has_url,
            is_verified=req.is_verified,
            posting_frequency_per_day=req.posting_frequency_per_day or (req.posts_count / max(1, req.account_age_days or 365)),
            avg_response_time_seconds=req.avg_response_time_seconds,
            night_activity_percentage=req.night_activity_percentage,
            message_similarity_rate=req.message_similarity_rate,
            interaction_reciprocity_rate=req.interaction_reciprocity_rate,
            bio_text_masked=redacted_bio,
            risk_score=risk_score,
            risk_category=risk_category,
            confidence_score=confidence,
            indicators_json=json.dumps([i.dict() for i in indicators]),
            review_status="PENDING" if risk_category in ["HIGH", "CRITICAL"] else "REVIEWED"
        )
        db.add(record)
        
    db.commit()
    db.refresh(record)
    
    return AccountAnalysisResponse(
        account_id=record.account_id,
        username_masked=record.username_masked,
        risk_score=record.risk_score,
        risk_category=record.risk_category,
        confidence_score=record.confidence_score,
        indicators=indicators,
        cluster_id=record.cluster_id,
        similar_accounts_count=0
    )


@router.post("/batch")
def analyze_batch_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Parses an uploaded CSV file containing permitted profile details.
    Validates columns, sanitizes PII, computes batch risk scores, and updates the review queue.
    """
    if not file.filename.endswith(('.csv', '.txt')):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
        
    try:
        content = file.file.read()
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read CSV: {str(e)}")
        
    # Map common CSV header variants
    col_mapping = {
        'followers': 'followers_count',
        'friends': 'following_count',
        'following': 'following_count',
        'statuses': 'posts_count',
        'statuses_count': 'posts_count',
        'posts': 'posts_count',
        'favorites': 'favourites_count',
        'favourites': 'favourites_count',
        'listed': 'listed_count',
        'age': 'account_age_days',
        'age_days': 'account_age_days',
        'bio': 'bio_text',
        'description': 'bio_text'
    }
    
    df.rename(columns={k: v for k, v in col_mapping.items() if k in df.columns}, inplace=True)
    
    # Verify core columns exist
    for req_col in ['followers_count', 'following_count']:
        if req_col not in df.columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required column '{req_col}' in CSV. Found: {list(df.columns)}"
            )
            
    processed_count = 0
    results_summary = []
    
    for idx, row in df.iterrows():
        raw_user = str(row.get('username') or row.get('screen_name') or f"user_{idx}")
        masked_user = mask_username(raw_user)
        anon_id = generate_anonymized_id(raw_user)
        
        acc_dict = {
            "followers_count": max(0, int(row.get('followers_count', 0))),
            "following_count": max(0, int(row.get('following_count', 0))),
            "posts_count": max(0, int(row.get('posts_count', 0))),
            "favourites_count": max(0, int(row.get('favourites_count', 0))),
            "listed_count": max(0, int(row.get('listed_count', 0))),
            "account_age_days": max(1, int(row.get('account_age_days', 365))),
            "has_profile_image": bool(row.get('has_profile_image', True)),
            "has_bio": bool(row.get('has_bio', True)),
            "has_url": bool(row.get('has_url', False)),
            "is_verified": bool(row.get('is_verified', False)),
            "bio_text": redact_sensitive_bio(str(row.get('bio_text', '')))
        }
        
        score, cat, conf = predictor.predict_risk(acc_dict)
        indicators = generate_risk_indicators(acc_dict, score)
        
        # Save record
        existing = db.query(AccountRecord).filter(AccountRecord.account_id == anon_id).first()
        if not existing:
            rec = AccountRecord(
                account_id=anon_id,
                username_masked=masked_user,
                followers_count=acc_dict["followers_count"],
                following_count=acc_dict["following_count"],
                posts_count=acc_dict["posts_count"],
                favourites_count=acc_dict["favourites_count"],
                listed_count=acc_dict["listed_count"],
                account_age_days=acc_dict["account_age_days"],
                has_profile_image=acc_dict["has_profile_image"],
                has_bio=acc_dict["has_bio"],
                has_url=acc_dict["has_url"],
                is_verified=acc_dict["is_verified"],
                posting_frequency_per_day=acc_dict["posts_count"] / acc_dict["account_age_days"],
                bio_text_masked=acc_dict["bio_text"],
                risk_score=score,
                risk_category=cat,
                confidence_score=conf,
                indicators_json=json.dumps([i.dict() for i in indicators]),
                review_status="PENDING" if cat in ["HIGH", "CRITICAL"] else "REVIEWED"
            )
            db.add(rec)
            processed_count += 1
            
        results_summary.append({
            "account_id": anon_id,
            "username_masked": masked_user,
            "risk_score": score,
            "risk_category": cat
        })
        
    db.commit()
    return {
        "status": "success",
        "total_processed": len(results_summary),
        "newly_saved": processed_count,
        "sample_preview": results_summary[:10]
    }
