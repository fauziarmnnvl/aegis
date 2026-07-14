from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ─── Auth ──────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: str
    password: str


class AdminResponse(BaseModel):
    id: int
    name: str
    email: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: AdminResponse


# ─── Assessment ─────────────────────────────────────────────
class AnswerItem(BaseModel):
    question_id: int
    selected_option_value: float


class AssessmentRequest(BaseModel):
    region_code: str
    disaster_type_ids: list[int]
    answers: list[AnswerItem]


from services.knowledge_engine import ResultIntelligence

class ActiveRuleOut(BaseModel):
    code: str
    alpha: float
    z: float


class DisasterResult(BaseModel):
    disaster_type_id: int
    disaster_name: str
    risk_index: float
    risk_category: str
    risk_category_detail: Optional['RiskCategoryOut'] = None
    data_source: Optional[str] = None
    data_source_updated: Optional[str] = None
    intelligence: ResultIntelligence


class AssessmentResponse(BaseModel):
    results: list[DisasterResult]
    assessment_id: str


# ─── Disaster Types ────────────────────────────────────────
class DisasterTypeOut(BaseModel):
    id: int
    code: str
    name: str
    description: Optional[str] = None
    status: str

    class Config:
        from_attributes = True


# ─── Variables ─────────────────────────────────────────────
class FuzzySetOut(BaseModel):
    id: int
    variable_id: Optional[int] = None
    name: str
    function_type: str
    points: list[float]

    class Config:
        from_attributes = True


class VariableOut(BaseModel):
    id: int
    code: str
    disaster_type_id: int
    name: str
    hvc_category: str
    fuzzy_sets: list[FuzzySetOut] = []

    class Config:
        from_attributes = True


# ─── Simple Questions ──────────────────────────────────────
class QuestionOptionOut(BaseModel):
    id: int
    text: str
    mapped_value: float

    class Config:
        from_attributes = True


class SimpleQuestionOut(BaseModel):
    id: int
    code: str
    disaster_type_id: Optional[int] = None
    hvc_category: str
    question_text: str
    weight: float
    indicator_name: Optional[str] = None
    short_positive: Optional[str] = None
    short_negative: Optional[str] = None
    recommendation: Optional[str] = None
    maintain_suggestion: Optional[str] = None
    why_important: Optional[str] = None
    benefits: Optional[str] = None
    priority_level: Optional[str] = None
    shared_across_disasters: bool
    options: list[QuestionOptionOut] = []

    class Config:
        from_attributes = True


# ─── Regions ───────────────────────────────────────────────
class RegionBaselineOut(BaseModel):
    disaster_type_id: int
    disaster_name: str
    baseline_hazard_score: Optional[float] = None
    data_source_name: Optional[str] = None
    data_source_type: Optional[str] = None
    region_summary: Optional[str] = None
    dominant_factor: Optional[str] = None
    last_updated_at: Optional[str] = None


class RegionDetailOut(BaseModel):
    code: str
    province: str
    city_or_regency: str
    city_type: Optional[str] = None
    baselines: list[RegionBaselineOut] = []


class RegionOut(BaseModel):
    code: str
    province: str
    city_or_regency: str
    city_type: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Admin CRUD ─────────────────────────────────────────────
class RuleOut(BaseModel):
    id: int
    code: str
    disaster_type_id: int
    bahaya_set: str
    kerentanan_set: str
    kapasitas_set: str
    output_fuzzy_set_id: int
    status: str

    class Config:
        from_attributes = True


class RiskCategoryOut(BaseModel):
    id: int
    code: str
    disaster_type_id: int
    name: str
    min_score: float
    max_score: float
    recommendation: str
    headline: Optional[str] = None
    hero_description: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None
    badge: Optional[str] = None

    class Config:
        from_attributes = True


class AssessmentOut(BaseModel):
    id: int
    region_code: str
    region_name: str
    disaster_type_id: int
    risk_index: float
    risk_category_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AdminUpdateRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None


class RegionUpdateRequest(BaseModel):
    province: Optional[str] = None
    city_or_regency: Optional[str] = None


class AnswerItemDetail(BaseModel):
    question_text: str
    selected_text: str


class PDFExportRequest(BaseModel):
    region_name: str
    province: str
    disaster_result: DisasterResult
    answers: list[AnswerItemDetail]
