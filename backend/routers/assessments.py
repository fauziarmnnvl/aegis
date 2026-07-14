from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session, load_only
from datetime import datetime

from database import get_db
from models import DisasterType, Rule, FuzzySet, RiskCategory, Region, SimpleQuestion, Assessment, AssessmentAnswer, AssessmentActiveRule
from schemas import AssessmentRequest, AssessmentResponse, DisasterResult
from services.answer_mapping import calculate_hvc_scores
from services.fuzzification import map_to_category
from services.tsukamoto_inference import run_tsukamoto
from services.knowledge_repository import knowledge_repo
from services.knowledge_engine import AssessmentContext, KnowledgeEngine

router = APIRouter(prefix="/assessments", tags=["assessments"])


@router.post("/process", response_model=AssessmentResponse)
def process_assessment(payload: AssessmentRequest, request: Request, db: Session = Depends(get_db)):
    results = []
    assessment_id = f"asm_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"

    # Get questions metadata
    all_questions = db.query(SimpleQuestion).options(load_only(
        SimpleQuestion.id,
        SimpleQuestion.hvc_category,
        SimpleQuestion.disaster_type_id,
        SimpleQuestion.code,
    )).all()
    questions_meta = [
        {
            "id": q.id,
            "hvc_category": q.hvc_category,
            "disaster_type_id": q.disaster_type_id,
            "code": q.code,
            "weight": 1.0,
        }
        for q in all_questions
    ]

    for dtid in payload.disaster_type_ids:
        disaster = db.query(DisasterType).filter(DisasterType.id == dtid).first()
        if not disaster:
            continue

        # Get baseline hazard for this region + disaster type
        region = (
            db.query(Region)
            .options(load_only(
                Region.code,
                Region.city_or_regency,
                Region.disaster_type_id,
                Region.baseline_hazard_score,
                Region.data_source_name,
                Region.last_updated_at,
            ))
            .filter(
                Region.code == payload.region_code,
                Region.disaster_type_id == dtid,
            )
            .first()
        )
        baseline_hazard = region.baseline_hazard_score if region else None

        # Filter questions meta for this disaster (including shared)
        dt_questions = [
            q
            for q in questions_meta
            if q["disaster_type_id"] == dtid or q["disaster_type_id"] is None
        ]

        # Calculate H, V, C scores
        hvc = calculate_hvc_scores(
            answers=[a.model_dump() for a in payload.answers],
            questions_meta=dt_questions,
            baseline_hazard=baseline_hazard,
        )

        # Build rule list for inference using KnowledgeRepository
        # To avoid DB queries inside the loop and use cache
        rule_list = []
        cached_rules = knowledge_repo.get_rules_by_disaster_type(dtid)
        for r in cached_rules:
            rule_list.append({
                "code": r["code"],
                "bahaya": r["bahaya_set"],
                "kerentanan": r["kerentanan_set"],
                "kapasitas": r["kapasitas_set"],
                "output": r["output_name"],
            })

        # Run Tsukamoto inference
        inference_result = run_tsukamoto(
            h_score=hvc["h_score"],
            v_score=hvc["v_score"],
            c_score=hvc["c_score"],
            rules=rule_list,
        )

        risk_index = inference_result["risk_index"]
        category_name = map_to_category(risk_index)

        # Get recommendation
        recommendation = ""
        risk_cat = (
            db.query(RiskCategory)
            .options(load_only(
                RiskCategory.id,
                RiskCategory.disaster_type_id,
                RiskCategory.name,
                RiskCategory.recommendation,
            ))
            .filter(
                RiskCategory.disaster_type_id == dtid,
                RiskCategory.name == category_name,
            )
            .first()
        )
        if risk_cat:
            recommendation = risk_cat.recommendation

        # Get data source info
        data_source = None
        data_source_updated = None
        if region:
            data_source = region.data_source_name
            data_source_updated = (
                region.last_updated_at.strftime("%Y-%m-%d") if region.last_updated_at else None
            )

        # Save assessment to DB
        db_assessment = Assessment(
            region_code=payload.region_code,
            region_name=f"{region.city_or_regency}" if region else payload.region_code,
            disaster_type_id=dtid,
            risk_index=risk_index,
            risk_category_id=risk_cat.id if risk_cat else None,
        )
        db.add(db_assessment)
        db.flush()

        for ans in payload.answers:
            db.add(AssessmentAnswer(
                assessment_id=db_assessment.id,
                question_id=ans.question_id,
                selected_option_value=ans.selected_option_value,
            ))

        for ar in inference_result["active_rules"]:
            db.add(AssessmentActiveRule(
                assessment_id=db_assessment.id,
                rule_code=ar["code"],
                alpha_value=ar["alpha"],
                z_value=ar["z"],
            ))

        # Buat dictionary mapped_answers (question_code -> value)
        q_code_map = {q["id"]: q["code"] for q in dt_questions}
        mapped_answers = {
            q_code_map[ans.question_id]: ans.selected_option_value
            for ans in payload.answers if ans.question_id in q_code_map
        }
        
        # Tambahkan meta id dan code ke raw answers untuk ResultIntelligence
        raw_answers_for_ctx = [
            {
                "question_id": ans.question_id,
                "question_code": q_code_map.get(ans.question_id, ""),
                "answer_value": ans.selected_option_value
            }
            for ans in payload.answers if ans.question_id in q_code_map
        ]

        # Inisialisasi AssessmentContext
        ctx = AssessmentContext(
            assessment_id=assessment_id,
            region_code=payload.region_code,
            disaster_type_id=dtid,
            disaster_name=disaster.name,
            answers=raw_answers_for_ctx,
            mapped_answers=mapped_answers,
            hvc_scores={
                "HAZARD": hvc["h_score"],
                "VULNERABILITY": hvc["v_score"],
                "CAPACITY": hvc["c_score"],
            },
            active_rules=inference_result["active_rules"],
            risk_score=risk_index,
            risk_category=category_name
        )
        
        # Eksekusi Knowledge Engine
        engine: KnowledgeEngine = request.app.state.knowledge_engine
        result_intelligence = engine.generate_intelligence(ctx)

        from schemas import RiskCategoryOut
        risk_detail = knowledge_repo.get_risk_category_detail(dtid, category_name)
        results.append(DisasterResult(
            disaster_type_id=dtid,
            disaster_name=disaster.name,
            risk_index=risk_index,
            risk_category=category_name,
            risk_category_detail=RiskCategoryOut(**risk_detail) if risk_detail else (RiskCategoryOut.from_orm(risk_cat) if risk_cat else None),
            data_source=data_source,
            data_source_updated=data_source_updated,
            intelligence=result_intelligence
        ))

    db.commit()

    return AssessmentResponse(results=results, assessment_id=assessment_id)


from fastapi.responses import Response
from schemas import PDFExportRequest
from services.pdf_generator import generate_assessment_pdf

@router.post("/export-pdf")
def export_assessment_pdf(payload: PDFExportRequest):
    try:
        pdf_bytes = generate_assessment_pdf(payload)
        filename = f"aegis-hasil-analisis-{payload.disaster_result.disaster_name.lower().replace(' ', '-')}-{datetime.now().strftime('%Y-%m-%d')}.pdf"
        
        return Response(
            content=pdf_bytes.getvalue(),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
