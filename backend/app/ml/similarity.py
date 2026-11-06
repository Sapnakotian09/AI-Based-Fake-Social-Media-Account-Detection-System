from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.ml.feature_engineering import extract_single_account_features

def compute_account_similarity(acc1: Dict[str, Any], acc2: Dict[str, Any]) -> Tuple[float, List[str]]:
    """
    Computes multidimensional similarity score (0.0 to 1.0) and generates
    human-understandable reasons for the similarity between two accounts.
    Explicitly does not claim similarity proves coordination.
    """
    reasons = []
    
    # 1. Numerical & Behavioral Feature Vector Cosine Similarity
    feat1 = extract_single_account_features(acc1).reshape(1, -1)
    feat2 = extract_single_account_features(acc2).reshape(1, -1)
    
    # Cosine similarity on numerical telemetry (0.0 to 1.0)
    norm1 = np.linalg.norm(feat1)
    norm2 = np.linalg.norm(feat2)
    if norm1 > 0 and norm2 > 0:
        meta_sim = float(np.dot(feat1, feat2.T)[0][0] / (norm1 * norm2))
    else:
        meta_sim = 0.0
    meta_sim = max(0.0, min(1.0, meta_sim))
    
    # 2. Bio Textual Similarity (if bios provided)
    bio1 = str(acc1.get("bio_text") or "").strip()
    bio2 = str(acc2.get("bio_text") or "").strip()
    text_sim = 0.0
    
    if len(bio1) > 5 and len(bio2) > 5:
        try:
            tfidf = TfidfVectorizer(stop_words='english')
            tfidf_mat = tfidf.fit_transform([bio1, bio2])
            text_sim = float(cosine_similarity(tfidf_mat[0:1], tfidf_mat[1:2])[0][0])
            if text_sim > 0.65:
                reasons.append(f"Near-duplicate profile descriptions ({text_sim * 100:.0f}% text match)")
            elif text_sim > 0.40:
                reasons.append(f"Shared biographical keywords and phrasing ({text_sim * 100:.0f}% text match)")
        except Exception:
            text_sim = 0.0
            
    # 3. Check for matching ratios or synchronized stats
    fol1, fol2 = acc1.get("followers_count", 0), acc2.get("followers_count", 0)
    foll1, foll2 = acc1.get("following_count", 0), acc2.get("following_count", 0)
    
    ratio1 = foll1 / (fol1 + 1.0)
    ratio2 = foll2 / (fol2 + 1.0)
    if abs(ratio1 - ratio2) < 0.5 and (ratio1 > 10.0 and ratio2 > 10.0):
        reasons.append(f"Nearly identical aggressive following ratio (~{ratio1:.1f}x)")
        
    age1 = acc1.get("account_age_days", 0)
    age2 = acc2.get("account_age_days", 0)
    if abs(age1 - age2) <= 3 and age1 > 0:
        reasons.append(f"Synchronized creation window (within {abs(age1 - age2)} days)")
        
    if not acc1.get("has_profile_image") and not acc2.get("has_profile_image"):
        reasons.append("Shared default avatar configuration (no custom photo)")
        
    # Weighted composite score
    if text_sim > 0:
        overall_similarity = (meta_sim * 0.45) + (text_sim * 0.55)
    else:
        overall_similarity = meta_sim
        
    overall_similarity = round(float(max(0.0, min(1.0, overall_similarity))), 3)
    if overall_similarity > 0.70 and not reasons:
        reasons.append("High structural correlation across social metrics and activity pacing")
        
    return overall_similarity, reasons
