from sqlalchemy import Column, Integer, String, JSON, Text, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Workspace(Base):
    __tablename__ = 'workspaces'

    id = Column(String, primary_key=True)
    name = Column(String)
    raw_idea = Column(Text)
    market_research = Column(JSON) # Stores ICP, viability, etc.
    product_architecture = Column(JSON) # Stores roadmap, tech_stack
    ui_ux_design = Column(JSON) # Missing column added for UI/UX Master
    financial_model = Column(JSON)
    vc_analysis = Column(JSON)
    builder_data = Column(JSON)
    idea_history = Column(JSON, default=[])
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
