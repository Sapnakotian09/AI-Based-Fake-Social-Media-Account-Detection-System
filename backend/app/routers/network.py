from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.account import AccountRecord
from app.schemas.account import NetworkGraphResponse
from app.ml.network_analyzer import build_network_graph

router = APIRouter(prefix="/network", tags=["Coordinated Network Analysis"])

@router.get("", response_model=NetworkGraphResponse)
def get_coordinated_network(
    similarity_threshold: float = Query(0.70, ge=0.5, le=0.99, description="Cosine similarity threshold for graph edges"),
    limit: int = Query(50, ge=10, le=150, description="Max accounts to include in network graph"),
    db: Session = Depends(get_db)
):
    """
    Constructs a NetworkX graph of accounts in the system.
    Returns nodes (with risk attributes) and edges (similarity weights and detected coordination reasons).
    """
    records = db.query(AccountRecord).order_by(AccountRecord.risk_score.desc()).limit(limit).all()
    
    account_dicts = []
    for r in records:
        account_dicts.append({
            "account_id": r.account_id,
            "username_masked": r.username_masked,
            "risk_score": r.risk_score,
            "risk_category": r.risk_category,
            "followers_count": r.followers_count,
            "following_count": r.following_count,
            "posts_count": r.posts_count,
            "favourites_count": r.favourites_count,
            "listed_count": r.listed_count,
            "account_age_days": r.account_age_days,
            "has_profile_image": r.has_profile_image,
            "has_bio": r.has_bio,
            "has_url": r.has_url,
            "is_verified": r.is_verified,
            "bio_text": r.bio_text_masked or ""
        })
        
    graph_response = build_network_graph(account_dicts, similarity_threshold=similarity_threshold)
    return graph_response
