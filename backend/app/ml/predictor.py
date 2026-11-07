import os
import joblib
from typing import Dict, Any, Tuple
import numpy as np

from app.config import settings
from app.ml.feature_engineering import extract_single_account_features

class RiskPredictor:
    def __init__(self):
        self.artifact = None
        self.load_model()

    def load_model(self):
        if os.path.exists(settings.MODEL_PATH):
            try:
                self.artifact = joblib.load(settings.MODEL_PATH)
                print(f"[Predictor] Model loaded successfully from {settings.MODEL_PATH}")
            except Exception as e:
                print(f"[Predictor] Error loading model: {e}")
                self.artifact = None
        else:
            print(f"[Predictor] Warning: Model artifact not found at {settings.MODEL_PATH}. Will use heuristic fallback.")

    def predict_risk(self, account_data: Dict[str, Any]) -> Tuple[float, str, float]:
        """
        Calculates calibrated risk score (0.0 to 100.0), risk category, and confidence.
        """
        # Extract permitted numerical feature vector
        features = extract_single_account_features(account_data)
        
        if self.artifact is not None:
            scaler = self.artifact["scaler"]
            model = self.artifact["model"]
            feat_names = self.artifact.get("feature_names", None)
            
            import pandas as pd
            if feat_names is not None:
                features_df = pd.DataFrame([features], columns=feat_names)
                features_scaled = scaler.transform(features_df)
            else:
                features_scaled = scaler.transform([features])
                
            # Probability of inauthentic class (index 1)
            probs = model.predict_proba(features_scaled)[0]
            raw_risk_prob = float(probs[1])
            confidence = float(np.max(probs))
            
            risk_score = round(raw_risk_prob * 100.0, 1)
        else:
            # Fallback heuristic calculation if artifact missing
            followers = max(0, int(account_data.get("followers_count", 0)))
            following = max(0, int(account_data.get("following_count", 0)))
            posts = max(0, int(account_data.get("posts_count", 0)))
            has_img = 1 if account_data.get("has_profile_image", True) else 0
            has_bio = 1 if account_data.get("has_bio", True) else 0
            
            ratio = following / (followers + 1.0)
            score = 20.0
            if ratio > 20: score += 35.0
            elif ratio > 5: score += 20.0
            if has_img == 0: score += 25.0
            if has_bio == 0: score += 15.0
            if posts == 0: score += 10.0
            
            risk_score = min(100.0, max(0.0, round(score, 1)))
            confidence = 0.85

        # Behavioral & Temporal Telemetry Adjustments (Multi-Signal Fusion)
        behavioral_delta = 0.0
        
        # 1. Response Latency (Speed)
        resp_time = account_data.get("avg_response_time_seconds")
        if resp_time is not None:
            resp_time = float(resp_time)
            if resp_time < 3.0:
                behavioral_delta += 22.0
            elif resp_time < 8.0:
                behavioral_delta += 10.0
            elif resp_time > 45.0:
                behavioral_delta -= 12.0

        # 2. Circadian Sleep Cycle (Night-Time Activity %)
        night_pct = account_data.get("night_activity_percentage")
        if night_pct is not None:
            night_pct = float(night_pct)
            if night_pct > 35.0:
                behavioral_delta += 16.0
            elif night_pct <= 10.0:
                behavioral_delta -= 8.0

        # 3. Message Template Repetition
        msg_sim = account_data.get("message_similarity_rate")
        if msg_sim is not None:
            msg_sim = float(msg_sim)
            if msg_sim > 0.80:
                behavioral_delta += 20.0
            elif msg_sim < 0.35:
                behavioral_delta -= 8.0

        # 4. Interaction Reciprocity
        recip_rate = account_data.get("interaction_reciprocity_rate")
        if recip_rate is not None:
            recip_rate = float(recip_rate)
            if recip_rate < 0.05:
                behavioral_delta += 14.0
            elif recip_rate > 0.40:
                behavioral_delta -= 10.0

        # Apply behavioral telemetry modifier
        risk_score = round(min(100.0, max(0.0, risk_score + behavioral_delta)), 1)

        # Determine category
        if risk_score < settings.LOW_RISK_THRESHOLD:
            category = "LOW"
        elif risk_score < settings.MEDIUM_RISK_THRESHOLD:
            category = "MEDIUM"
        elif risk_score < settings.HIGH_RISK_THRESHOLD:
            category = "HIGH"
        else:
            category = "CRITICAL"
            
        return risk_score, category, confidence

predictor = RiskPredictor()
