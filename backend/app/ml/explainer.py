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

    # 6. Response Latency / Reply Speed (Bot Trigger vs Human)
    resp_time = account_data.get("avg_response_time_seconds")
    if resp_time is not None:
        resp_time = float(resp_time)
        if resp_time < 3.0:
            indicators.append(RiskIndicator(
                title="Sub-Human Reply Latency (Automated Webhook)",
                impact="CRITICAL",
                score_delta=22.0,
                description=f"Average response time is {resp_time:.1f}s. Instantaneous reply speed indicates automated socket/script trigger."
            ))
        elif resp_time < 8.0:
            indicators.append(RiskIndicator(
                title="Rapid Programmatic Response Pacing",
                impact="HIGH_RISK",
                score_delta=10.0,
                description=f"Average response time is {resp_time:.1f}s, significantly faster than normal conversational reading and typing."
            ))
        elif resp_time > 45.0:
            indicators.append(RiskIndicator(
                title="Natural Human Response Delay",
                impact="LEGITIMATE",
                score_delta=-12.0,
                description=f"Average response time is {resp_time:.0f}s, demonstrating realistic human reading, thinking, and typing latency."
            ))

    # 7. Circadian Rhythm & Sleep Cycle Analysis
    night_pct = account_data.get("night_activity_percentage")
    if night_pct is not None:
        night_pct = float(night_pct)
        if night_pct > 35.0:
            indicators.append(RiskIndicator(
                title="24/7 Activity Anomaly (No Sleep Cycle)",
                impact="HIGH_RISK",
                score_delta=16.0,
                description=f"{night_pct:.0f}% of activity occurs during local sleep hours (12 AM–6 AM). 24/7 continuous activity indicates cloud server automation."
            ))
        elif night_pct <= 10.0:
            indicators.append(RiskIndicator(
                title="Healthy Biological Sleep Window",
                impact="LEGITIMATE",
                score_delta=-8.0,
                description=f"Only {night_pct:.0f}% activity overnight, consistent with a natural human circadian sleep cycle."
            ))

    # 8. Outbound Message Pattern & Semantic Similarity
    msg_sim = account_data.get("message_similarity_rate")
    if msg_sim is not None:
        msg_sim = float(msg_sim)
        if msg_sim > 0.80:
            indicators.append(RiskIndicator(
                title="Repetitive Message Templates",
                impact="CRITICAL",
                score_delta=20.0,
                description=f"Outbound messages share {msg_sim * 100:.0f}% semantic similarity. Strong signal of copy-paste spam or programmatic templating."
            ))
        elif msg_sim < 0.35:
            indicators.append(RiskIndicator(
                title="High Linguistic Diversity (Natural Human)",
                impact="LEGITIMATE",
                score_delta=-8.0,
                description="High vocabulary entropy and varied sentence phrasing typical of organic human communication."
            ))

    # 9. Conversational Reciprocity (Mutual vs One-Way Spray)
    recip_rate = account_data.get("interaction_reciprocity_rate")
    if recip_rate is not None:
        recip_rate = float(recip_rate)
        if recip_rate < 0.05:
            indicators.append(RiskIndicator(
                title="Unreciprocated One-Way Spam Spray",
                impact="HIGH_RISK",
                score_delta=14.0,
                description=f"Only {recip_rate * 100:.1f}% of outbound messages receive replies. Characteristic of unsolicited broadcast spam."
            ))
        elif recip_rate > 0.40:
            indicators.append(RiskIndicator(
                title="High Interaction Reciprocity",
                impact="LEGITIMATE",
                score_delta=-10.0,
                description=f"{recip_rate * 100:.0f}% of conversations are two-way, reflecting mutual human engagement and friendships."
            ))

    return indicators
