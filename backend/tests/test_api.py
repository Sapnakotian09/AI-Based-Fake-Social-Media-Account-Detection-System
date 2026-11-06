import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.utils.privacy import mask_username, redact_sensitive_bio
from app.ml.feature_engineering import extract_single_account_features

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["ml_engine"] == "operational"

def test_privacy_masking():
    # Username masking
    assert mask_username("@sarah_connor") == "@sa***or"
    assert mask_username("alex") == "@al***ex"
    assert mask_username("") == "@an***ous"
    
    # Sensitive bio redaction
    bio = "Contact me at test@example.com or visit https://spamlink.xyz"
    redacted = redact_sensitive_bio(bio)
    assert "[REDACTED_EMAIL]" in redacted
    assert "[EXTERNAL_LINK]" in redacted
    assert "test@example.com" not in redacted

def test_feature_engineering_bounds():
    dummy = {
        "followers_count": 100,
        "following_count": 50,
        "posts_count": 200,
        "account_age_days": 100,
        "has_profile_image": True,
        "has_bio": True
    }
    vec = extract_single_account_features(dummy)
    assert len(vec) == 14
    assert vec[0] > 0  # ratio

def test_dashboard_stats():
    response = client.get("/api/stats")
    assert response.status_code == 200
    data = response.json()
    assert "total_analyzed" in data
    assert data["total_analyzed"] > 0
    assert "risk_distribution" in data
    assert "recent_activity" in data

def test_single_account_analysis_high_risk():
    payload = {
        "username": "@spambot_army_99",
        "followers_count": 5,
        "following_count": 3200,
        "posts_count": 1500,
        "account_age_days": 15,
        "has_profile_image": False,
        "has_bio": False,
        "has_url": True
    }
    response = client.post("/api/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] > 60.0
    assert data["risk_category"] in ["HIGH", "CRITICAL"]
    assert len(data["indicators"]) > 0
    assert data["username_masked"] == "@sp***99"  # Masked!

def test_single_account_analysis_low_risk():
    payload = {
        "username": "@alice_engineer",
        "followers_count": 850,
        "following_count": 320,
        "posts_count": 640,
        "account_age_days": 720,
        "has_profile_image": True,
        "has_bio": True,
        "has_url": False,
        "is_verified": False
    }
    response = client.post("/api/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] < 40.0
    assert data["risk_category"] in ["LOW", "MEDIUM"]

def test_network_graph():
    response = client.get("/api/network")
    assert response.status_code == 200
    data = response.json()
    assert "nodes" in data
    assert "edges" in data
    assert len(data["nodes"]) > 0

def test_moderator_review_workflow():
    # Analyze account
    payload = {
        "username": "@suspicious_node_x",
        "followers_count": 2,
        "following_count": 1900,
        "posts_count": 100,
        "account_age_days": 10
    }
    res = client.post("/api/analyze", json=payload)
    acc_id = res.json()["account_id"]
    
    # Update status to FALSE_POSITIVE with notes (Human-in-the-Loop)
    update_payload = {
        "review_status": "FALSE_POSITIVE",
        "moderator_notes": "Verified offline identity; legitimate emerging artist."
    }
    update_res = client.patch(f"/api/review/{acc_id}", json=update_payload)
    assert update_res.status_code == 200
    assert update_res.json()["current_status"] == "FALSE_POSITIVE"
