from sqlalchemy import Column, Integer, String, DECIMAL
from .database import Base

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    region = Column(String, index=True)
    amount = Column(DECIMAL)
    salesperson = Column(String)