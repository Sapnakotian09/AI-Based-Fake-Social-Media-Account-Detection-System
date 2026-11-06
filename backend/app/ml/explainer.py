from typing import Dict, Any, List
from app.schemas.account import RiskIndicator

def generate_risk_indicators(account_data: Dict[str, Any], risk_score: float) -> List[RiskIndicator]:
    """
    Computes transparent, understandable indicator contributions explaining WHY
    an account received its specific risk score.
    Does NOT invent fake explanations or use sensitive PII.
    """
    indicators = []
    
    followers = max(0, int(account_data.get("followers_count", 0)))
    following = max(0, int(account_data.get("following_count", 0)))
    posts = max(0, int(account_data.get("posts_count", 0)))
    favourites = max(0, int(account_data.get("favourites_count", 0)))
    age_days = max(1, int(account_data.get("account_age_days", 365)))
    has_image = account_data.get("has_profile_image", True)
    has_bio = account_data.get("has_bio", True)
    has_url = account_data.get("has_url", False)
    is_verified = account_data.get("is_verified", False)
    
    ratio = following / (followers + 1.0)
    posts_per_day = account_data.get("posting_frequency_per_day")
    if posts_per_day is None:
        posts_per_day = posts / float(age_days)
        
    # 1. Following-to-Follower Ratio Analysis
    if ratio > 50.0:
        indicators.append(RiskIndicator(
            title="Severe Follower/Following Imbalance",
            impact="HIGH_RISK",
            score_delta=28.0,
            description=f"Following {following:,} accounts while only having {followers:,} followers (ratio: {ratio:.1f}x). Characteristic of automated follower-harvesting bots."
        ))
    elif ratio > 15.0:
        indicators.append(RiskIndicator(
            title="Elevated Following-to-Follower Ratio",
            impact="MEDIUM_RISK",
            score_delta=14.0,
            description=f"High following count ({following:,}) relative to audience ({followers:,}). Often associated with aggressive mass-following schemes."
        ))
    elif followers > 200 and ratio < 2.0:
        indicators.append(RiskIndicator(
            title="Balanced Organic Follower Ratio",
            impact="LEGITIMATE",
            score_delta=-15.0,
            description="Organic follower-to-following distribution typical of verified or natural individual profiles."
        ))
        
    # 2. Profile Completeness Indicators
    missing_elements = []
    if not has_image:
        missing_elements.append("Default Avatar (No Custom Image)")
    if not has_bio:
        missing_elements.append("Blank Bio Description")
        
    if missing_elements:
        indicators.append(RiskIndicator(
            title="Incomplete Profile Setup",
            impact="MEDIUM_RISK" if len(missing_elements) > 1 else "LOW_RISK",
            score_delta=20.0 if len(missing_elements) > 1 else 10.0,
            description=f"Missing key identity elements: {', '.join(missing_elements)}. Spambots frequently operate with minimal customization."
        ))
    else:
        indicators.append(RiskIndicator(
            title="Complete Profile Identity",
            impact="LEGITIMATE",
            score_delta=-10.0,
            description="Custom profile picture and biographical details populated."
        ))
        
    # 3. Pacing & Activity Density
    if posts_per_day > 60.0:
        indicators.append(RiskIndicator(
            title="Superhuman Posting Frequency",
            impact="CRITICAL",
            score_delta=32.0,
            description=f"Averaging {posts_per_day:.1f} posts per day. Pacing exceeds typical human capability, indicating programmatic automation or API syndication."
        ))
    elif posts_per_day > 25.0:
        indicators.append(RiskIndicator(
            title="High-Velocity Posting Velocity",
            impact="MEDIUM_RISK",
            score_delta=15.0,
            description=f"Posting rate of {posts_per_day:.1f} posts/day indicates continuous automated broadcasting."
        ))
    elif posts == 0 and age_days > 60:
        indicators.append(RiskIndicator(
            title="Dormant Inactive Account",
            impact="LOW_RISK",
            score_delta=8.0,
            description=f"Account has been open for {age_days} days with zero recorded posts. Potential sleeper bot or abandoned profile."
        ))
        
    # 4. Engagement reciprocity (likes given vs. content posted)
    if posts > 50 and favourites == 0:
        indicators.append(RiskIndicator(
            title="Zero Social Interaction (Unidirectional Broadcast)",
            impact="MEDIUM_RISK",
            score_delta=12.0,
            description="Account broadcasts messages without ever liking, bookmarking, or engaging with other community members."
        ))
        
    # 5. Verified Status
    if is_verified:
        indicators.append(RiskIndicator(
            title="Verified Identity Checkmark",
            impact="LEGITIMATE",
            score_delta=-25.0,
            description="Account has passed external platform identity verification."
        ))

    return indicators
