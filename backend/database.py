from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# The Connection String (Matches your docker-compose.yml)
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE_NAME
URL_DATABASE = "postgresql://admin:password@localhost:5432/agent_db"

# 1. Create the Engine (The actual connection)
engine = create_engine(URL_DATABASE)

# 2. Create the SessionLocal (The "Key" to talk to the DB)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 3. Create the Base (The foundation for your Tables)
Base = declarative_base()

# Dependency (Helper function to get a DB session)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()