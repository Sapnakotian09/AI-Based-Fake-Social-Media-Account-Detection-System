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
