import re
import hashlib

def mask_username(username: str) -> str:
    """
    Masks usernames to protect personal identifiable information (PII).
    Example: '@alexsmith99' -> '@al***99'
             'charlie'      -> '@ch***ie'
    """
    if not username:
        return "@an***ous"
    
    clean_user = username.lstrip("@").strip()
    if len(clean_user) <= 3:
        return f"@{clean_user[0]}***"
    
    prefix = clean_user[:2]
    suffix = clean_user[-2:]
    return f"@{prefix}***{suffix}"

def generate_anonymized_id(identifier: str) -> str:
    """Generates an opaque anonymized ID for account tracking without exposing raw handles."""
    if not identifier:
        identifier = "default_user"
    hash_hex = hashlib.sha256(str(identifier).encode('utf-8')).hexdigest()[:8].upper()
    return f"ACC-{hash_hex}"

def redact_sensitive_bio(bio_text: str) -> str:
    """
    Redacts emails, phone numbers, and direct URL domains from user bio text
    to preserve privacy while keeping behavioral semantics for NLP.
    """
    if not bio_text or not isinstance(bio_text, str):
        return ""
    
    # Redact email addresses
    redacted = re.sub(r'[\w\.-]+@[\w\.-]+\.\w+', '[REDACTED_EMAIL]', bio_text)
    # Redact phone numbers (simple international/domestic formats)
    redacted = re.sub(r'(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}', '[REDACTED_PHONE]', redacted)
    # Redact specific URLs
    redacted = re.sub(r'https?://[^\s]+', '[EXTERNAL_LINK]', redacted)
    return redacted.strip()
