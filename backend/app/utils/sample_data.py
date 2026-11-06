import json
import random
from sqlalchemy.orm import Session
from app.models.account import AccountRecord
from app.ml.predictor import predictor
from app.ml.explainer import generate_risk_indicators
from app.utils.privacy import mask_username

DEMO_PROFILES = [
    # Cluster A: Coordinated Follower Farming Ring (High Risk)
    {
        "account_id": "ACC-BOT-01",
        "username_masked": "@cr***88",
        "followers_count": 12,
        "following_count": 2840,
        "posts_count": 340,
        "favourites_count": 2,
        "listed_count": 0,
        "account_age_days": 18,
        "has_profile_image": False,
        "has_bio": False,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 18.8,
        "bio_text_masked": "Check out link in bio! Best crypto rewards and daily airdrop! [EXTERNAL_LINK]"
    },
    {
        "account_id": "ACC-BOT-02",
        "username_masked": "@cr***91",
        "followers_count": 14,
        "following_count": 2790,
        "posts_count": 315,
        "favourites_count": 0,
        "listed_count": 0,
        "account_age_days": 18,
        "has_profile_image": False,
        "has_bio": False,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 17.5,
        "bio_text_masked": "Check out link in bio! Best crypto rewards and daily airdrop! [EXTERNAL_LINK]"
    },
    {
        "account_id": "ACC-BOT-03",
        "username_masked": "@cr***44",
        "followers_count": 9,
        "following_count": 2910,
        "posts_count": 390,
        "favourites_count": 1,
        "listed_count": 0,
        "account_age_days": 19,
        "has_profile_image": False,
        "has_bio": False,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 20.5,
        "bio_text_masked": "Check out link in bio! Best crypto rewards and daily airdrop! [EXTERNAL_LINK]"
    },
    
    # Cluster B: High-Velocity Spambots
    {
        "account_id": "ACC-SPAM-01",
        "username_masked": "@ne***02",
        "followers_count": 35,
        "following_count": 1850,
        "posts_count": 4820,
        "favourites_count": 5,
        "listed_count": 1,
        "account_age_days": 45,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 107.1,
        "bio_text_masked": "Breaking news updates around the clock. Automated syndication network."
    },
    {
        "account_id": "ACC-SPAM-02",
        "username_masked": "@ne***07",
        "followers_count": 40,
        "following_count": 1910,
        "posts_count": 5100,
        "favourites_count": 3,
        "listed_count": 1,
        "account_age_days": 46,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 110.8,
        "bio_text_masked": "Breaking news updates around the clock. Automated syndication network."
    },
    
    # Borderline Genuine (Unusual behavior: Needs Moderator Review!)
    {
        "account_id": "ACC-REV-01",
        "username_masked": "@de***ev",
        "followers_count": 18,
        "following_count": 320,
        "posts_count": 4,
        "favourites_count": 85,
        "listed_count": 0,
        "account_age_days": 12,
        "has_profile_image": True,
        "has_bio": False,
        "has_url": False,
        "is_verified": False,
        "posting_frequency_per_day": 0.33,
        "bio_text_masked": ""
    },
    {
        "account_id": "ACC-REV-02",
        "username_masked": "@lu***er",
        "followers_count": 2,
        "following_count": 450,
        "posts_count": 0,
        "favourites_count": 210,
        "listed_count": 0,
        "account_age_days": 180,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": False,
        "is_verified": False,
        "posting_frequency_per_day": 0.0,
        "bio_text_masked": "Just here to read tech news and follow open source."
    },
    
    # Organic Genuine Users (Low Risk)
    {
        "account_id": "ACC-GEN-01",
        "username_masked": "@so***ia",
        "followers_count": 680,
        "following_count": 420,
        "posts_count": 1450,
        "favourites_count": 2800,
        "listed_count": 14,
        "account_age_days": 920,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": True,
        "is_verified": False,
        "posting_frequency_per_day": 1.57,
        "bio_text_masked": "Software Engineer & open-source contributor. Reading sci-fi and brewing coffee."
    },
    {
        "account_id": "ACC-GEN-02",
        "username_masked": "@ma***us",
        "followers_count": 4200,
        "following_count": 580,
        "posts_count": 3200,
        "favourites_count": 6400,
        "listed_count": 85,
        "account_age_days": 1650,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": True,
        "is_verified": True,
        "posting_frequency_per_day": 1.93,
        "bio_text_masked": "Cybersecurity researcher and conference speaker. AI ethics and safety advocate."
    },
    {
        "account_id": "ACC-GEN-03",
        "username_masked": "@pr***ya",
        "followers_count": 210,
        "following_count": 260,
        "posts_count": 480,
        "favourites_count": 1150,
        "listed_count": 3,
        "account_age_days": 410,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": False,
        "is_verified": False,
        "posting_frequency_per_day": 1.17,
        "bio_text_masked": "Product designer, watercolor hobbyist, mountain hiker."
    }
]

def seed_demo_accounts_if_empty(db: Session):
    """Populates the database with realistic demonstration accounts if empty."""
    existing_count = db.query(AccountRecord).count()
    if existing_count > 0:
        return
        
    print("[Seed] Populating demonstration accounts for dashboard...")
    for p in DEMO_PROFILES:
        score, cat, conf = predictor.predict_risk(p)
        indicators = generate_risk_indicators(p, score)
        
        # Pre-assign review status based on risk
        if cat in ["HIGH", "CRITICAL"]:
            status = "PENDING"
            cluster = "Cluster-1" if "BOT" in p["account_id"] else "Cluster-2"
        elif "REV" in p["account_id"]:
            status = "PENDING"
            cluster = None
        else:
            status = "REVIEWED"
            cluster = None
            
        record = AccountRecord(
            account_id=p["account_id"],
            username_masked=p["username_masked"],
            followers_count=p["followers_count"],
            following_count=p["following_count"],
            posts_count=p["posts_count"],
            favourites_count=p["favourites_count"],
            listed_count=p["listed_count"],
            account_age_days=p["account_age_days"],
            has_profile_image=p["has_profile_image"],
            has_bio=p["has_bio"],
            has_url=p["has_url"],
            is_verified=p["is_verified"],
            posting_frequency_per_day=p["posting_frequency_per_day"],
            bio_text_masked=p.get("bio_text_masked"),
            risk_score=score,
            risk_category=cat,
            confidence_score=conf,
            indicators_json=json.dumps([ind.dict() for ind in indicators]),
            cluster_id=cluster,
            review_status=status
        )
        db.add(record)
        
    db.commit()
    print(f"[Seed] Successfully seeded {len(DEMO_PROFILES)} demonstration profiles.")
