import pytest
from services.answer_mapping import calculate_hvc_scores
from services.fuzzification import fuzzify_input
from services.tsukamoto_inference import run_tsukamoto
from database import SessionLocal
from models import SimpleQuestion

from services.knowledge_repository import KnowledgeRepository
from services.fuzzification import map_to_category

@pytest.fixture(scope="module")
def db_session():
    db = SessionLocal()
    yield db
    db.close()

def simulate_engine(db, dtid, answers, baseline_hazard=None):
    all_questions = db.query(SimpleQuestion).filter(SimpleQuestion.disaster_type_id == dtid).all()
    questions_meta = [
        {
            "id": q.id,
            "hvc_category": q.hvc_category,
            "weight": q.weight,
        } for q in all_questions
    ]
    scores = calculate_hvc_scores(answers, questions_meta, baseline_hazard)
    
    repo = KnowledgeRepository()
    raw_rules = repo.get_rules_by_disaster_type(dtid)
    rules = []
    for r in raw_rules:
        rules.append({
            "code": r["code"],
            "bahaya": r["bahaya_set"],
            "kerentanan": r["kerentanan_set"],
            "kapasitas": r["kapasitas_set"],
            "output": r["output_name"],
        })
    
    res = run_tsukamoto(scores["h_score"], scores["v_score"], scores["c_score"], rules)
    risk_index = res["risk_index"]
    category = map_to_category(risk_index)
    
    return {
        "h_score": scores["h_score"],
        "v_score": scores["v_score"],
        "c_score": scores["c_score"],
        "risk_index": risk_index,
        "category": category,
    }

def test_scenario_1_extreme_bad(db_session):
    answers = [
        {"question_id": 1, "selected_option_value": 90},
        {"question_id": 2, "selected_option_value": 90},
        {"question_id": 3, "selected_option_value": 90},
        {"question_id": 4, "selected_option_value": 90},
        {"question_id": 5, "selected_option_value": 90},
        {"question_id": 6, "selected_option_value": 90},
        {"question_id": 7, "selected_option_value": 10},
        {"question_id": 8, "selected_option_value": 10},
    ]
    res = simulate_engine(db_session, dtid=1, answers=answers, baseline_hazard=90)
    assert res["category"] in ["TINGGI", "SANGAT_TINGGI"]

def test_scenario_2_very_good(db_session):
    answers = [
        {"question_id": 1, "selected_option_value": 10}, 
        {"question_id": 2, "selected_option_value": 10}, 
        {"question_id": 3, "selected_option_value": 10}, 
        {"question_id": 4, "selected_option_value": 10}, 
        {"question_id": 5, "selected_option_value": 10}, 
        {"question_id": 6, "selected_option_value": 10}, 
        {"question_id": 7, "selected_option_value": 90}, 
        {"question_id": 8, "selected_option_value": 90}, 
    ]
    res = simulate_engine(db_session, dtid=1, answers=answers, baseline_hazard=10)
    assert res["category"] == "RENDAH"

def test_scenario_3_moderate(db_session):
    answers = [
        {"question_id": 1, "selected_option_value": 50}, 
        {"question_id": 2, "selected_option_value": 50}, 
        {"question_id": 3, "selected_option_value": 50}, 
        {"question_id": 4, "selected_option_value": 50}, 
        {"question_id": 5, "selected_option_value": 50}, 
        {"question_id": 6, "selected_option_value": 50}, 
        {"question_id": 7, "selected_option_value": 90}, 
        {"question_id": 8, "selected_option_value": 90}, 
    ]
    res = simulate_engine(db_session, dtid=1, answers=answers, baseline_hazard=50)
    assert res["category"] == "SEDANG"

def test_scenario_4_worst_case(db_session):
    answers = [
        {"question_id": 1, "selected_option_value": 90}, 
        {"question_id": 2, "selected_option_value": 90}, 
        {"question_id": 3, "selected_option_value": 90}, 
        {"question_id": 4, "selected_option_value": 90}, 
        {"question_id": 5, "selected_option_value": 90}, 
        {"question_id": 6, "selected_option_value": 90}, 
        {"question_id": 7, "selected_option_value": 10}, 
        {"question_id": 8, "selected_option_value": 10}, 
    ]
    res = simulate_engine(db_session, dtid=1, answers=answers, baseline_hazard=90)
    assert res["category"] == "SANGAT_TINGGI"

def test_scenario_5_best_case(db_session):
    answers = [
        {"question_id": 1, "selected_option_value": 10}, 
        {"question_id": 2, "selected_option_value": 10}, 
        {"question_id": 3, "selected_option_value": 10}, 
        {"question_id": 4, "selected_option_value": 10}, 
        {"question_id": 5, "selected_option_value": 10}, 
        {"question_id": 6, "selected_option_value": 10}, 
        {"question_id": 7, "selected_option_value": 90}, 
        {"question_id": 8, "selected_option_value": 90}, 
    ]
    res = simulate_engine(db_session, dtid=1, answers=answers, baseline_hazard=10)
    assert res["category"] == "RENDAH"
