import math
from typing import Dict, Any, List
import numpy as np
import pandas as pd

FEATURE_NAMES = [
    "follower_following_ratio",
    "following_follower_ratio",
    "activity_reputation",
    "posts_per_day",
    "favorites_per_post",
    "profile_completeness",
    "listed_per_follower",
    "has_profile_image",
    "has_bio",
    "has_url",
    "is_verified",
    "log_followers",
    "log_following",
    "log_posts"
]

def extract_single_account_features(account_data: Dict[str, Any]) -> np.ndarray:
    """
    Extracts permitted behavioral and profile completeness features from a single account dictionary.
    Excludes sensitive personal data (gender, real names, exact locations, racial/ethnic traits).
    """
    followers = max(0, int(account_data.get("followers_count", 0)))
    following = max(0, int(account_data.get("following_count", 0)))
    posts = max(0, int(account_data.get("posts_count", 0)))
    favorites = max(0, int(account_data.get("favourites_count", 0)))
    listed = max(0, int(account_data.get("listed_count", 0)))
    age_days = max(1, int(account_data.get("account_age_days", 365)))
    
    has_image = 1.0 if account_data.get("has_profile_image", True) else 0.0
    has_bio = 1.0 if account_data.get("has_bio", True) else 0.0
    has_url = 1.0 if account_data.get("has_url", False) else 0.0
    is_verified = 1.0 if account_data.get("is_verified", False) else 0.0
    
    # 1. Ratio signals
    follower_following_ratio = followers / (following + 1.0)
    following_follower_ratio = following / (followers + 1.0)
    activity_reputation = followers / (followers + following + 1.0)
    
    # 2. Activity pacing signals
    posting_frequency = account_data.get("posting_frequency_per_day")
    if posting_frequency is not None and posting_frequency >= 0:
        posts_per_day = float(posting_frequency)
    else:
        posts_per_day = posts / float(age_days)
    
    favorites_per_post = favorites / max(posts, 1.0)
    listed_per_follower = listed / max(followers, 1.0)
    
    # 3. Completeness score (0.0 to 1.0)
    profile_completeness = (has_image * 0.4) + (has_bio * 0.3) + (has_url * 0.15) + (is_verified * 0.15)
    
    # 4. Log-transformed scale metrics for handling skewed social distributions
    log_followers = math.log1p(followers)
    log_following = math.log1p(following)
    log_posts = math.log1p(posts)
    
    feature_vector = [
        follower_following_ratio,
        following_follower_ratio,
        activity_reputation,
        posts_per_day,
        favorites_per_post,
        profile_completeness,
        listed_per_follower,
        has_image,
        has_bio,
        has_url,
        is_verified,
        log_followers,
        log_following,
        log_posts
    ]
    return np.array(feature_vector, dtype=np.float32)

def extract_dataframe_features(df: pd.DataFrame) -> pd.DataFrame:
    """Extracts the standard feature matrix from a Pandas DataFrame for batch analysis."""
    records = []
    for _, row in df.iterrows():
        feat = extract_single_account_features(row.to_dict())
        records.append(feat)
    return pd.DataFrame(records, columns=FEATURE_NAMES)
