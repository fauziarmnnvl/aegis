from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from database import get_db
from models import (
    DisasterType, Variable, FuzzySet, Rule, RiskCategory,
    SimpleQuestion, SimpleQuestionOption, Region, Assessment,
    Admin,
)
from routers.admin_auth import get_current_admin
from schemas import (
    DisasterTypeOut, VariableOut, FuzzySetOut,
    RuleOut, RiskCategoryOut, AssessmentOut,
    AdminUpdateRequest, AdminResponse,
    RegionUpdateRequest, RegionOut,
)
from pydantic import BaseModel

router = APIRouter(prefix="/admin", tags=["admin-data"], dependencies=[Depends(get_current_admin)])

# ─── Schemas ────────────────────────────────────────────────

class DisasterTypeCreate(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    status: str = "active"

class DisasterTypeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

class VariableCreate(BaseModel):
    disaster_type_id: int
    code: str
    name: str
    hvc_category: str

class VariableUpdate(BaseModel):
    name: Optional[str] = None
    hvc_category: Optional[str] = None

class FuzzySetCreate(BaseModel):
    variable_id: Optional[int] = None
    name: str
    function_type: str
    points: list[float]

class FuzzySetUpdate(BaseModel):
    name: Optional[str] = None
    function_type: Optional[str] = None
    points: Optional[list[float]] = None

class RuleCreate(BaseModel):
    disaster_type_id: int
    code: str
    bahaya_set: str
    kerentanan_set: str
    kapasitas_set: str
    output_fuzzy_set_id: int
    status: str = "active"

class RuleUpdate(BaseModel):
    bahaya_set: Optional[str] = None
    kerentanan_set: Optional[str] = None
    kapasitas_set: Optional[str] = None
    output_fuzzy_set_id: Optional[int] = None
    status: Optional[str] = None

class RiskCategoryCreate(BaseModel):
    disaster_type_id: int
    code: str
    name: str
    min_score: float
    max_score: float
    recommendation: str = ""

class RiskCategoryUpdate(BaseModel):
    name: Optional[str] = None
    min_score: Optional[float] = None
    max_score: Optional[float] = None
    recommendation: Optional[str] = None

class QuestionOptionSchema(BaseModel):
    text: str
    mapped_value: int

class QuestionCreate(BaseModel):
    disaster_type_id: Optional[int] = None
    code: str
    hvc_category: str
    question_text: str
    shared_across_disasters: bool = False
    options: list[QuestionOptionSchema] = []

class QuestionUpdate(BaseModel):
    question_text: Optional[str] = None
    hvc_category: Optional[str] = None
    status: Optional[str] = None

class QuestionOptionUpdate(BaseModel):
    options: list[QuestionOptionSchema] = []

class PasswordChange(BaseModel):
    current_password: str
    new_password: str


# ─── Disaster Types ─────────────────────────────────────────
@router.get("/disaster-types", response_model=list[DisasterTypeOut])
def list_types(db: Session = Depends(get_db)):
    return db.query(DisasterType).all()

@router.post("/disaster-types", response_model=DisasterTypeOut)
def create_type(payload: DisasterTypeCreate, db: Session = Depends(get_db)):
    dt = DisasterType(code=payload.code, name=payload.name, description=payload.description, status=payload.status)
    db.add(dt); db.commit(); db.refresh(dt)
    return dt

@router.put("/disaster-types/{type_id}", response_model=DisasterTypeOut)
def update_type(type_id: int, payload: DisasterTypeUpdate, db: Session = Depends(get_db)):
    dt = db.query(DisasterType).filter(DisasterType.id == type_id).first()
    if not dt: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items(): setattr(dt, k, v)
    db.commit(); db.refresh(dt)
    return dt

@router.delete("/disaster-types/{type_id}")
def delete_type(type_id: int, db: Session = Depends(get_db)):
    dt = db.query(DisasterType).filter(DisasterType.id == type_id).first()
    if not dt: raise HTTPException(404)
    db.delete(dt); db.commit()
    return {"ok": True}


# ─── Variables ──────────────────────────────────────────────
@router.get("/variables", response_model=list[VariableOut])
def list_variables(disaster_type_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Variable)
    if disaster_type_id: q = q.filter(Variable.disaster_type_id == disaster_type_id)
    return q.all()

@router.post("/variables", response_model=VariableOut)
def create_variable(payload: VariableCreate, db: Session = Depends(get_db)):
    v = Variable(**payload.model_dump())
    db.add(v); db.commit(); db.refresh(v)
    return v

@router.put("/variables/{var_id}", response_model=VariableOut)
def update_variable(var_id: int, payload: VariableUpdate, db: Session = Depends(get_db)):
    v = db.query(Variable).filter(Variable.id == var_id).first()
    if not v: raise HTTPException(404)
    for k, vv in payload.model_dump(exclude_unset=True).items(): setattr(v, k, vv)
    db.commit(); db.refresh(v)
    return v

@router.delete("/variables/{var_id}")
def delete_variable(var_id: int, db: Session = Depends(get_db)):
    v = db.query(Variable).filter(Variable.id == var_id).first()
    if not v: raise HTTPException(404)
    db.delete(v); db.commit()
    return {"ok": True}


# ─── Fuzzy Sets ─────────────────────────────────────────────
@router.get("/fuzzy-sets", response_model=list[FuzzySetOut])
def list_fuzzy_sets(db: Session = Depends(get_db)):
    return db.query(FuzzySet).all()

@router.post("/fuzzy-sets", response_model=FuzzySetOut)
def create_fuzzy_set(payload: FuzzySetCreate, db: Session = Depends(get_db)):
    fs = FuzzySet(**payload.model_dump())
    db.add(fs); db.commit(); db.refresh(fs)
    return fs

@router.put("/fuzzy-sets/{fs_id}", response_model=FuzzySetOut)
def update_fuzzy_set(fs_id: int, payload: FuzzySetUpdate, db: Session = Depends(get_db)):
    fs = db.query(FuzzySet).filter(FuzzySet.id == fs_id).first()
    if not fs: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items(): setattr(fs, k, v)
    db.commit(); db.refresh(fs)
    return fs

@router.delete("/fuzzy-sets/{fs_id}")
def delete_fuzzy_set(fs_id: int, db: Session = Depends(get_db)):
    fs = db.query(FuzzySet).filter(FuzzySet.id == fs_id).first()
    if not fs: raise HTTPException(404)
    db.delete(fs); db.commit()
    return {"ok": True}


# ─── Rules ──────────────────────────────────────────────────
@router.get("/rules", response_model=list[RuleOut])
def list_rules(disaster_type_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Rule)
    if disaster_type_id: q = q.filter(Rule.disaster_type_id == disaster_type_id)
    return q.all()

@router.post("/rules", response_model=RuleOut)
def create_rule(payload: RuleCreate, db: Session = Depends(get_db)):
    r = Rule(**payload.model_dump())
    db.add(r); db.commit(); db.refresh(r)
    return r

@router.put("/rules/{rule_id}", response_model=RuleOut)
def update_rule(rule_id: int, payload: RuleUpdate, db: Session = Depends(get_db)):
    r = db.query(Rule).filter(Rule.id == rule_id).first()
    if not r: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items(): setattr(r, k, v)
    db.commit(); db.refresh(r)
    return r

@router.delete("/rules/{rule_id}")
def delete_rule(rule_id: int, db: Session = Depends(get_db)):
    r = db.query(Rule).filter(Rule.id == rule_id).first()
    if not r: raise HTTPException(404)
    db.delete(r); db.commit()
    return {"ok": True}


# ─── Risk Categories ────────────────────────────────────────
@router.get("/risk-categories", response_model=list[RiskCategoryOut])
def list_risk_categories(disaster_type_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(RiskCategory)
    if disaster_type_id: q = q.filter(RiskCategory.disaster_type_id == disaster_type_id)
    return q.all()

@router.post("/risk-categories", response_model=RiskCategoryOut)
def create_risk_category(payload: RiskCategoryCreate, db: Session = Depends(get_db)):
    rc = RiskCategory(**payload.model_dump())
    db.add(rc); db.commit(); db.refresh(rc)
    return rc

@router.put("/risk-categories/{rc_id}", response_model=RiskCategoryOut)
def update_risk_category(rc_id: int, payload: RiskCategoryUpdate, db: Session = Depends(get_db)):
    rc = db.query(RiskCategory).filter(RiskCategory.id == rc_id).first()
    if not rc: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items(): setattr(rc, k, v)
    db.commit(); db.refresh(rc)
    return rc

@router.delete("/risk-categories/{rc_id}")
def delete_risk_category(rc_id: int, db: Session = Depends(get_db)):
    rc = db.query(RiskCategory).filter(RiskCategory.id == rc_id).first()
    if not rc: raise HTTPException(404)
    db.delete(rc); db.commit()
    return {"ok": True}


# ─── Questions ──────────────────────────────────────────────
@router.get("/questions", response_model=list[dict])
def list_questions(disaster_type_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(SimpleQuestion)
    if disaster_type_id: q = q.filter(SimpleQuestion.disaster_type_id == disaster_type_id)
    questions = q.all()
    result = []
    for qq in questions:
        opts = [{"id": o.id, "text": o.option_text, "mapped_value": o.mapped_value} for o in qq.options]
        result.append({
            "id": qq.id, "code": qq.code, "disaster_type_id": qq.disaster_type_id,
            "hvc_category": qq.hvc_category, "question_text": qq.question_text,
            "shared_across_disasters": bool(qq.shared_across_disasters), "status": qq.status,
            "options": opts,
        })
    return result

@router.post("/questions", response_model=dict)
def create_question(payload: QuestionCreate, db: Session = Depends(get_db)):
    q = SimpleQuestion(
        disaster_type_id=payload.disaster_type_id, code=payload.code,
        hvc_category=payload.hvc_category, question_text=payload.question_text,
        shared_across_disasters=1 if payload.shared_across_disasters else 0, status="active",
    )
    db.add(q); db.flush()
    for opt in payload.options:
        db.add(SimpleQuestionOption(question_id=q.id, option_text=opt.text, mapped_value=opt.mapped_value))
    db.commit(); db.refresh(q)
    return {"id": q.id, "code": q.code}

@router.put("/questions/{qid}")
def update_question(qid: int, payload: QuestionUpdate, db: Session = Depends(get_db)):
    q = db.query(SimpleQuestion).filter(SimpleQuestion.id == qid).first()
    if not q: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items():
        if k == "shared_across_disasters": v = 1 if v else 0
        setattr(q, k, v)
    db.commit()
    return {"ok": True}

@router.put("/questions/{qid}/options")
def update_question_options(qid: int, payload: QuestionOptionUpdate, db: Session = Depends(get_db)):
    q = db.query(SimpleQuestion).filter(SimpleQuestion.id == qid).first()
    if not q: raise HTTPException(404)
    db.query(SimpleQuestionOption).filter(SimpleQuestionOption.question_id == qid).delete()
    for opt in payload.options:
        db.add(SimpleQuestionOption(question_id=qid, option_text=opt.text, mapped_value=opt.mapped_value))
    db.commit()
    return {"ok": True}

@router.delete("/questions/{qid}")
def delete_question(qid: int, db: Session = Depends(get_db)):
    q = db.query(SimpleQuestion).filter(SimpleQuestion.id == qid).first()
    if not q: raise HTTPException(404)
    db.query(SimpleQuestionOption).filter(SimpleQuestionOption.question_id == qid).delete()
    db.delete(q); db.commit()
    return {"ok": True}


# ─── Regions ────────────────────────────────────────────────
@router.get("/regions", response_model=list[RegionOut])
def list_admin_regions(db: Session = Depends(get_db)):
    return db.query(Region).all()

@router.put("/regions/{code}")
def update_region(code: str, payload: RegionUpdateRequest, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.code == code).first()
    if not region: raise HTTPException(404)
    for k, v in payload.model_dump(exclude_unset=True).items(): setattr(region, k, v)
    db.commit()
    return {"ok": True}


# ─── Assessments ────────────────────────────────────────────
@router.get("/assessments", response_model=list[AssessmentOut])
def list_assessments(db: Session = Depends(get_db)):
    return db.query(Assessment).order_by(Assessment.id.desc()).limit(100).all()

@router.delete("/assessments/{aid}")
def delete_assessment(aid: int, db: Session = Depends(get_db)):
    a = db.query(Assessment).filter(Assessment.id == aid).first()
    if not a: raise HTTPException(404)
    db.query(AssessmentAnswer).filter(AssessmentAnswer.assessment_id == aid).delete()
    db.query(AssessmentActiveRule).filter(AssessmentActiveRule.assessment_id == aid).delete()
    db.delete(a); db.commit()
    return {"ok": True}


# ─── Admin Profile ──────────────────────────────────────────
@router.put("/profile", response_model=AdminResponse)
def update_profile(payload: AdminUpdateRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    a = db.query(Admin).filter(Admin.id == admin.id).first()
    if payload.name: a.name = payload.name
    if payload.email: a.email = payload.email
    db.commit(); db.refresh(a)
    return AdminResponse(id=a.id, name=a.name, email=a.email)

@router.post("/change-password")
def change_password(payload: PasswordChange, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    from routers.admin_auth import pwd_context
    a = db.query(Admin).filter(Admin.id == admin.id).first()
    if not pwd_context.verify(payload.current_password, a.password_hash):
        raise HTTPException(400, detail="Password saat ini salah")
    a.password_hash = pwd_context.hash(payload.new_password)
    db.commit()
    return {"ok": True}
