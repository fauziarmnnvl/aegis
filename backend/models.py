from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from database import Base


class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class DisasterType(Base):
    __tablename__ = "disaster_types"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(20), default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    variables = relationship("Variable", back_populates="disaster_type")
    rules = relationship("Rule", back_populates="disaster_type")
    risk_categories = relationship("RiskCategory", back_populates="disaster_type")
    simple_questions = relationship("SimpleQuestion", back_populates="disaster_type")
    regions = relationship("Region", back_populates="disaster_type")


class Variable(Base):
    __tablename__ = "variables"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=False)
    name = Column(String(100), nullable=False)
    hvc_category = Column(String(20), nullable=False)
    source_type = Column(String(30), nullable=False)
    min_value = Column(Integer, default=0)
    max_value = Column(Integer, default=100)
    status = Column(String(20), default="active")

    disaster_type = relationship("DisasterType", back_populates="variables")
    fuzzy_sets = relationship("FuzzySet", back_populates="variable")


class FuzzySet(Base):
    __tablename__ = "fuzzy_sets"

    id = Column(Integer, primary_key=True, index=True)
    variable_id = Column(Integer, ForeignKey("variables.id"), nullable=True)
    name = Column(String(30), nullable=False)
    function_type = Column(String(30), nullable=False)
    points = Column(JSON, nullable=False)

    variable = relationship("Variable", back_populates="fuzzy_sets")


class Rule(Base):
    __tablename__ = "rules"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(30), unique=True, nullable=False, index=True)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=False)
    bahaya_set = Column(String(30), nullable=False)
    kerentanan_set = Column(String(30), nullable=False)
    kapasitas_set = Column(String(30), nullable=False)
    output_fuzzy_set_id = Column(Integer, ForeignKey("fuzzy_sets.id"), nullable=False)
    status = Column(String(20), default="active")

    disaster_type = relationship("DisasterType", back_populates="rules")


class RiskCategory(Base):
    __tablename__ = "risk_categories"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(30), unique=True, nullable=False, index=True)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=False)
    name = Column(String(30), nullable=False)
    min_score = Column(Float, nullable=False)
    max_score = Column(Float, nullable=False)
    recommendation = Column(Text, nullable=False)
    headline = Column(String(100), nullable=True)
    hero_description = Column(Text, nullable=True)
    color = Column(String(30), nullable=True)
    icon = Column(String(50), nullable=True)
    badge = Column(String(50), nullable=True)

    disaster_type = relationship("DisasterType", back_populates="risk_categories")


class SimpleQuestion(Base):
    __tablename__ = "simple_questions"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=True)
    hvc_category = Column(String(20), nullable=False)
    question_text = Column(Text, nullable=False)
    weight = Column(Float, default=1.0)
    indicator_name = Column(String(100), nullable=True)
    short_positive = Column(Text, nullable=True)
    short_negative = Column(Text, nullable=True)
    recommendation = Column(Text, nullable=True)
    maintain_suggestion = Column(Text, nullable=True)
    why_important = Column(Text, nullable=True)
    benefits = Column(Text, nullable=True)
    priority_level = Column(String(30), nullable=True)
    shared_across_disasters = Column(Integer, default=0)
    status = Column(String(20), default="active")

    disaster_type = relationship("DisasterType", back_populates="simple_questions")
    options = relationship("SimpleQuestionOption", back_populates="question", cascade="all, delete-orphan")


class SimpleQuestionOption(Base):
    __tablename__ = "simple_question_options"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("simple_questions.id"), nullable=False)
    option_text = Column(String(200), nullable=False)
    mapped_value = Column(Float, nullable=False)

    question = relationship("SimpleQuestion", back_populates="options")


class Region(Base):
    __tablename__ = "regions"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), nullable=False, index=True)
    province = Column(String(100), nullable=False)
    city_or_regency = Column(String(100), nullable=False)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=False)
    baseline_hazard_score = Column(Float, nullable=True)
    data_source_name = Column(String(200), nullable=True)
    data_source_type = Column(String(30), nullable=True)
    data_source_note = Column(Text, nullable=True)
    region_summary = Column(Text, nullable=True)
    dominant_factor = Column(String(100), nullable=True)
    last_updated_at = Column(DateTime, nullable=True)

    disaster_type = relationship("DisasterType", back_populates="regions")


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    region_code = Column(String(20), nullable=False)
    region_name = Column(String(200), nullable=True)
    disaster_type_id = Column(Integer, ForeignKey("disaster_types.id"), nullable=False)
    risk_index = Column(Float, nullable=True)
    risk_category_id = Column(Integer, ForeignKey("risk_categories.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    disaster_type = relationship("DisasterType")
    risk_category = relationship("RiskCategory")
    answers = relationship("AssessmentAnswer", back_populates="assessment", cascade="all, delete-orphan")
    active_rules = relationship("AssessmentActiveRule", back_populates="assessment", cascade="all, delete-orphan")


class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"

    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("assessments.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("simple_questions.id"), nullable=False)
    selected_option_value = Column(Float, nullable=False)

    assessment = relationship("Assessment", back_populates="answers")


class AssessmentActiveRule(Base):
    __tablename__ = "assessment_active_rules"

    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("assessments.id"), nullable=False)
    rule_code = Column(String(30), nullable=False)
    alpha_value = Column(Float, nullable=False)
    z_value = Column(Float, nullable=False)

    assessment = relationship("Assessment", back_populates="active_rules")
