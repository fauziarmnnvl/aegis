import csv
import os
import bcrypt
from datetime import datetime
from database import SessionLocal, engine, Base
from models import (
    Admin, DisasterType, Variable, FuzzySet, Rule, RiskCategory,
    SimpleQuestion, SimpleQuestionOption, Region,
    Assessment, AssessmentAnswer, AssessmentActiveRule
)

Base.metadata.create_all(bind=engine)

def get_or_create(model, db, **kwargs):
    instance = db.query(model).filter_by(**kwargs).first()
    if instance:
        return instance, False
    instance = model(**kwargs)
    db.add(instance)
    db.flush()
    return instance, True

def read_csv(filename):
    path = os.path.join(os.path.dirname(__file__), "..", "docs", "dataset", filename)
    if not os.path.exists(path):
        print(f"File not found: {path}")
        return []
    with open(path, mode='r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        return list(reader)

def seed():
    db = SessionLocal()

    # 1. ADMIN
    existing = db.query(Admin).filter(Admin.email == "admin@aegis.id").first()
    if not existing:
        pw_hash = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode()
        admin = Admin(name="Admin Aegis", email="admin@aegis.id", password_hash=pw_hash)
        db.add(admin)
        print("+ Admin created")

    # 2. DISASTER TYPES
    types_data = [
        {"id": 1, "code": "GEMPA", "name": "Gempa Bumi", "status": "active"},
        {"id": 2, "code": "BANJIR", "name": "Banjir", "status": "active"},
        {"id": 3, "code": "LONGSOR", "name": "Tanah Longsor", "status": "active"},
        {"id": 4, "code": "KARHUTLA", "name": "Kebakaran Hutan dan Lahan", "status": "active"},
        {"id": 5, "code": "ERUPSI", "name": "Letusan Gunung Berapi", "status": "active"},
    ]
    dt_map = {}
    for dt in types_data:
        instance, _ = get_or_create(DisasterType, db, id=dt["id"], code=dt["code"], name=dt["name"], status=dt["status"])
        dt_map[dt["code"]] = dt["id"]
    print("+ 5 disaster types seeded")

    # 3. VARIABLES
    vars_data = [
        {"id": 1, "code": "H_GEMPA", "dt": 1, "name": "Bahaya Gempa", "hvc": "BAHAYA"},
        {"id": 2, "code": "V_GEMPA", "dt": 1, "name": "Kerentanan Gempa", "hvc": "KERENTANAN"},
        {"id": 3, "code": "C_GEMPA", "dt": 1, "name": "Kapasitas Gempa", "hvc": "KAPASITAS"},
        {"id": 4, "code": "H_BANJIR", "dt": 2, "name": "Bahaya Banjir", "hvc": "BAHAYA"},
        {"id": 5, "code": "V_BANJIR", "dt": 2, "name": "Kerentanan Banjir", "hvc": "KERENTANAN"},
        {"id": 6, "code": "C_BANJIR", "dt": 2, "name": "Kapasitas Banjir", "hvc": "KAPASITAS"},
        {"id": 7, "code": "H_LONGSOR", "dt": 3, "name": "Bahaya Longsor", "hvc": "BAHAYA"},
        {"id": 8, "code": "V_LONGSOR", "dt": 3, "name": "Kerentanan Longsor", "hvc": "KERENTANAN"},
        {"id": 9, "code": "C_LONGSOR", "dt": 3, "name": "Kapasitas Longsor", "hvc": "KAPASITAS"},
        {"id": 10, "code": "H_KARHUTLA", "dt": 4, "name": "Bahaya Karhutla", "hvc": "BAHAYA"},
        {"id": 11, "code": "V_KARHUTLA", "dt": 4, "name": "Kerentanan Karhutla", "hvc": "KERENTANAN"},
        {"id": 12, "code": "C_KARHUTLA", "dt": 4, "name": "Kapasitas Karhutla", "hvc": "KAPASITAS"},
        {"id": 13, "code": "H_ERUPSI", "dt": 5, "name": "Bahaya Erupsi", "hvc": "BAHAYA"},
        {"id": 14, "code": "V_ERUPSI", "dt": 5, "name": "Kerentanan Erupsi", "hvc": "KERENTANAN"},
        {"id": 15, "code": "C_ERUPSI", "dt": 5, "name": "Kapasitas Erupsi", "hvc": "KAPASITAS"},
    ]
    for v in vars_data:
        source_type = "region_baseline" if v["hvc"] == "BAHAYA" else "question_group"
        get_or_create(Variable, db, id=v["id"], code=v["code"],
                      disaster_type_id=v["dt"], name=v["name"],
                      hvc_category=v["hvc"], source_type=source_type)
    print("+ 15 variables seeded")

    # 4. FUZZY SETS (Output mapping)
    output_sets_data = [
        {"id": 1, "name": "RENDAH", "function_type": "linear_turun", "points": [10, 30]},
        {"id": 2, "name": "SEDANG", "function_type": "linear_naik", "points": [25, 50]},
        {"id": 3, "name": "TINGGI", "function_type": "linear_naik", "points": [50, 75]},
        {"id": 4, "name": "SANGAT_TINGGI", "function_type": "linear_naik", "points": [70, 100]},
    ]
    fs_map = {}
    for fs in output_sets_data:
        instance, _ = get_or_create(FuzzySet, db, id=fs["id"], name=fs["name"],
                                    function_type=fs["function_type"], points=fs["points"])
        fs_map[fs["name"]] = fs["id"]
    print("+ 4 output fuzzy sets seeded")
    
    # Clean up operational data before seeding
    db.query(AssessmentActiveRule).delete()
    db.query(AssessmentAnswer).delete()
    db.query(Assessment).delete()
    db.query(SimpleQuestionOption).delete()
    db.query(SimpleQuestion).delete()
    db.query(Region).delete()
    db.query(Rule).delete()
    db.query(RiskCategory).delete()
    db.flush()

    # 5. REGIONS & REGIONAL CONTEXT IRBI
    # We will map baseline hazard scores from IRBI
    irbi_csv = read_csv("regional_context_irbi.csv")
    irbi_map = {row["city_code"]: row for row in irbi_csv}

    regions_csv = read_csv("regions_final.csv")
    total_regions_seeded = 0
    for r in regions_csv:
        city_code = r["city_code"]
        province = r["province_name"]
        city = r["city_name"]
        
        # Load baseline scores if available
        irbi_data = irbi_map.get(city_code, {})
        baselines = {
            1: irbi_data.get("earthquake_score"),
            2: irbi_data.get("flood_score"),
            3: irbi_data.get("landslide_score"),
            4: None,
            5: None
        }

        # Create one region entry per disaster type
        for dt_id in [1, 2, 3, 4, 5]:
            bl_score = baselines[dt_id]
            baseline_val = float(bl_score) if bl_score and bl_score.replace('.','',1).isdigit() else None
            
            db.add(Region(
                code=city_code,
                province=province,
                city_or_regency=city,
                disaster_type_id=dt_id,
                baseline_hazard_score=baseline_val,
                data_source_name="IRBI BNPB" if baseline_val else None,
                data_source_type="resmi" if baseline_val else None,
                region_summary=r.get("region_summary"),
                dominant_factor=r.get("dominant_factor"),
                last_updated_at=datetime.utcnow()
            ))
            total_regions_seeded += 1
    print(f"+ {total_regions_seeded} region-disaster pairs seeded from regions_final.csv")

    # 6. RISK CATEGORIES
    rc_csv = read_csv("risk_level_mapping.csv")
    for rc in rc_csv:
        if rc["component"] != "RISK":
            continue
        level = rc["level"] # RENDAH, SEDANG, TINGGI, SANGAT TINGGI
        
        # Generate categories for each disaster type since risk_categories table has disaster_type_id
        for dt_id in [1, 2, 3, 4, 5]:
            code = f"RC_{dt_id}_{level.replace(' ', '_')}"
            db.add(RiskCategory(
                code=code,
                disaster_type_id=dt_id,
                name=level,
                min_score=float(rc["min_score"]),
                max_score=float(rc["max_score"]),
                recommendation=rc["description"],
                headline=rc.get("headline"),
                hero_description=rc.get("hero_description"),
                color=rc.get("color"),
                icon=rc.get("icon"),
                badge=rc.get("badge")
            ))
    print(f"+ Risk categories seeded from risk_level_mapping.csv")

    # 7. QUESTIONS
    q_csv = read_csv("questions.csv")
    for q in q_csv:
        dt_id = dt_map.get(q["disaster_code"])
        is_shared = 1 if not q["disaster_code"] else 0
        
        q_id_str = "".join(filter(str.isdigit, q["question_id"]))
        
        db.add(SimpleQuestion(
            id=int(q_id_str) if q_id_str else None,
            code=q["question_code"],
            disaster_type_id=dt_id,
            hvc_category=q["hvc_category"],
            question_text=q["question_text"],
            weight=float(q.get("weight", 1.0)),
            indicator_name=q.get("indicator_name"),
            short_positive=q.get("short_positive"),
            short_negative=q.get("short_negative"),
            recommendation=q.get("recommendation"),
            maintain_suggestion=q.get("maintain_suggestion"),
            why_important=q.get("why_important"),
            benefits=q.get("benefits"),
            priority_level=q.get("priority_level"),
            shared_across_disasters=is_shared,
            status=q["status"]
        ))
    print(f"+ {len(q_csv)} questions seeded from questions.csv")

    # 8. ANSWER OPTIONS
    ans_csv = read_csv("answer_options.csv")
    for ans in ans_csv:
        opt_id_str = "".join(filter(str.isdigit, ans["option_id"]))
        q_id_str = "".join(filter(str.isdigit, ans["question_id"]))
        
        db.add(SimpleQuestionOption(
            id=int(opt_id_str) if opt_id_str else None,
            question_id=int(q_id_str) if q_id_str else None,
            option_text=ans["option_label"],
            mapped_value=float(ans["mapped_value"])
        ))
    print(f"+ {len(ans_csv)} answer options seeded from answer_options.csv")

    # 9. RULES
    rules_csv = read_csv("rules.csv")
    level_map = {
        "HIGH": "TINGGI",
        "MODERATE": "SEDANG",
        "LOW": "RENDAH"
    }
    for r in rules_csv:
        dt_id = dt_map.get(r["disaster_code"])
        
        out_set_name = r["risk_level"]
        # Map output fuzzy set name correctly
        if "SANGAT TINGGI" in out_set_name:
            out_set_name = "SANGAT_TINGGI"

        fs_id = fs_map.get(out_set_name, 2) # default to SEDANG
        
        rule_id_str = "".join(filter(str.isdigit, r["rule_id"]))

        db.add(Rule(
            id=int(rule_id_str) if rule_id_str else None,
            code=r["rule_id"],
            disaster_type_id=dt_id,
            bahaya_set=level_map.get(r["hazard_level"].strip().upper(), "SEDANG"),
            kerentanan_set=level_map.get(r["vulnerability_level"].strip().upper(), "SEDANG"),
            kapasitas_set=level_map.get(r["capacity_level"].strip().upper(), "SEDANG"),
            output_fuzzy_set_id=fs_id,
            status=r["status"]
        ))
    print(f"+ {len(rules_csv)} rules seeded from rules.csv")

    db.commit()
    db.close()
    print("\n[OK] Seeding complete from CSV Final Dataset!")

if __name__ == "__main__":
    seed()
