import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.account import AccountRecord, ReviewAuditLog
from app.schemas.account import ReviewUpdateRequest

router = APIRouter(prefix="/review", tags=["Moderator Review Workflow"])

@router.patch("/{account_id}")
def update_account_review(
    account_id: str,
    req: ReviewUpdateRequest,
    db: Session = Depends(get_db)
):
    """
    Updates the review status and notes for a specific account.
    Valid statuses: PENDING, REVIEWED, ESCALATED, FALSE_POSITIVE.
    Maintains an immutable audit log of all human moderator decisions.
    Strictly follows constraint: Human makes the final decision; no automatic account punishments.
    """
    record = db.query(AccountRecord).filter(AccountRecord.account_id == account_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Account not found.")
        
    old_status = record.review_status
    record.review_status = req.review_status.upper()
    if req.moderator_notes is not None:
        record.moderator_notes = req.moderator_notes.strip()
    record.reviewed_at = datetime.datetime.utcnow()
    
    # Create audit log entry
    audit = ReviewAuditLog(
        account_id=account_id,
        previous_status=old_status,
        new_status=record.review_status,
        moderator_notes=req.moderator_notes
    )
    db.add(audit)
    db.commit()
    db.refresh(record)
    
    return {
        "status": "success",
        "account_id": record.account_id,
        "previous_status": old_status,
        "current_status": record.review_status,
        "moderator_notes": record.moderator_notes,
        "message": f"Account status successfully updated to {record.review_status}."
    }

@router.get("/audit/{account_id}")
def get_audit_trail(
    account_id: str,
    db: Session = Depends(get_db)
):
    logs = db.query(ReviewAuditLog).filter(ReviewAuditLog.account_id == account_id).order_by(ReviewAuditLog.timestamp.desc()).all()
    return [{
        "previous_status": l.previous_status,
        "new_status": l.new_status,
        "notes": l.moderator_notes,
        "timestamp": l.timestamp.strftime("%Y-%m-%d %H:%M:%S")
    } for l in logs]
