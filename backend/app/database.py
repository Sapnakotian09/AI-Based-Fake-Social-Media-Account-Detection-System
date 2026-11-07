from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings

engine = create_engine(
    settings.DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def init_db():
    from app.models.account import AccountRecord, ReviewAuditLog
    from sqlalchemy import inspect, text
    Base.metadata.create_all(bind=engine)
    
    # Auto-migrate new behavioral columns if using existing SQLite database
    try:
        inspector = inspect(engine)
        if "accounts" in inspector.get_table_names():
            existing_cols = [col["name"] for col in inspector.get_columns("accounts")]
            new_cols = [
                ("avg_response_time_seconds", "FLOAT"),
                ("night_activity_percentage", "FLOAT"),
                ("message_similarity_rate", "FLOAT"),
                ("interaction_reciprocity_rate", "FLOAT"),
            ]
            with engine.connect() as conn:
                for col_name, col_type in new_cols:
                    if col_name not in existing_cols:
                        conn.execute(text(f"ALTER TABLE accounts ADD COLUMN {col_name} {col_type}"))
                conn.commit()
    except Exception as e:
        print(f"[DB Auto-Migration] Notice: {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
