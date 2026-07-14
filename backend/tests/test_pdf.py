import sys
sys.path.append(".")
from datetime import datetime
from services.pdf_generator import generate_assessment_pdf, get_risk_color
from schemas import PDFExportRequest, AnswerItemDetail, DisasterResult
from services.knowledge_engine import ResultIntelligence, Finding, Mitigation, Summary

# Dummy data
intel = ResultIntelligence(
    summary=Summary(hero_narrative="", executive_summary=""),
    key_findings=[Finding(category="A", semantic_topic="B", title="F1", description="E1", explanation_role="PRIMARY_DRIVER", severity=1.0, source_question="Q1", source_answer="A1")],
    priority_mitigations=[Mitigation(semantic_key="K1", title="T1", why_important="E1", benefits="B1", first_step="S1", priority=1)],
    protective_factors=[],
    risk_score=50.0,
    risk_level="SEDANG",
    regional_context={"baseline_hazard": "B", "historical_notes": [], "title": "T", "summary": "S"}
)

res = DisasterResult(
    disaster_type_id=1,
    disaster_name="Gempa",
    risk_index=50.0,
    risk_category="SEDANG",
    intelligence=intel
)

payload = PDFExportRequest(
    region_name="Kota A",
    province="Provinsi B",
    disaster_result=res,
    answers=[AnswerItemDetail(question_text="Q1", selected_text="A1")]
)

try:
    buf = generate_assessment_pdf(payload)
    with open("test.pdf", "wb") as f:
        f.write(buf.getvalue())
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()
