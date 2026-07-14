import csv
import os
from typing import List, Dict, Any
from database import SessionLocal
from models import Region, SimpleQuestion, SimpleQuestionOption, Rule, RiskCategory, FuzzySet, DisasterType
from sqlalchemy.orm import load_only

class KnowledgeRepository:
    """
    Data Access Layer (Repository) untuk Knowledge Engine.
    Membaca dataset dan menyimpannya di memori sebagai Singleton Cache.
    """
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(KnowledgeRepository, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self, dataset_dir: str = None):
        if self._initialized:
            return
        
        if dataset_dir is None:
            root_dataset = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "..", "docs", "dataset")
            )
            legacy_dataset = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "docs", "dataset")
            )
            self.dataset_dir = root_dataset if os.path.exists(root_dataset) else legacy_dataset
        else:
            self.dataset_dir = dataset_dir

        # In-Memory Cache
        self._questions = {}          # question_code -> dict
        self._answer_options = {}     # question_id -> list of options
        self._mitigations = []        # list of dict
        self._regional_context = {}   # region_code -> dict
        self._rules = []              # list of Rule objects/dicts
        self._risk_categories = []    # list of dicts
        self._regions = {}            # region_code -> list of baselines
        
        self.load_all()
        self._initialized = True

    def load_all(self):
        """Memuat seluruh dataset dari SQLite (dan CSV jika diperlukan) ke In-Memory Cache."""
        self._load_from_db()
        self._load_question_copy_from_csv()
        self._load_risk_mapping_from_csv()
        self._load_mitigations_from_csv()
        self._load_regional_context_from_csv()
        
    def _read_csv(self, filename: str) -> List[Dict[str, str]]:
        path = os.path.join(self.dataset_dir, filename)
        if not os.path.exists(path):
            return []
        
        with open(path, mode='r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            return list(reader)

    def _load_from_db(self):
        db = SessionLocal()
        try:
            # Load Questions
            questions = db.query(SimpleQuestion).options(load_only(
                SimpleQuestion.id,
                SimpleQuestion.code,
                SimpleQuestion.disaster_type_id,
                SimpleQuestion.hvc_category,
                SimpleQuestion.question_text,
                SimpleQuestion.shared_across_disasters,
            )).all()
            for q in questions:
                self._questions[q.code] = {
                    "id": q.id,
                    "code": q.code,
                    "disaster_type_id": q.disaster_type_id,
                    "hvc_category": q.hvc_category,
                    "question_text": q.question_text,
                    "indicator_name": None,
                    "short_positive": None,
                    "short_negative": None,
                    "recommendation": None,
                    "maintain_suggestion": None,
                    "priority_level": None,
                    "shared_across_disasters": q.shared_across_disasters
                }

            # Load Answer Options
            options = db.query(SimpleQuestionOption).all()
            for opt in options:
                qid = str(opt.question_id)
                if qid not in self._answer_options:
                    self._answer_options[qid] = []
                self._answer_options[qid].append({
                    "id": opt.id,
                    "question_id": opt.question_id,
                    "option_label": opt.option_text,
                    "option_text": opt.option_text,
                    "mapped_value": opt.mapped_value
                })

            # Load Rules
            rules = db.query(Rule).all()
            # Fetch fuzzy sets to get output name
            fuzzy_sets = {fs.id: fs.name for fs in db.query(FuzzySet).all()}
            for r in rules:
                self._rules.append({
                    "code": r.code,
                    "disaster_type_id": r.disaster_type_id,
                    "bahaya_set": r.bahaya_set,
                    "kerentanan_set": r.kerentanan_set,
                    "kapasitas_set": r.kapasitas_set,
                    "output_fuzzy_set_id": r.output_fuzzy_set_id,
                    "output_name": fuzzy_sets.get(r.output_fuzzy_set_id, "SEDANG")
                })

            # Load Risk Categories
            categories = db.query(RiskCategory).options(load_only(
                RiskCategory.id,
                RiskCategory.code,
                RiskCategory.disaster_type_id,
                RiskCategory.name,
                RiskCategory.min_score,
                RiskCategory.max_score,
                RiskCategory.recommendation,
            )).all()
            for c in categories:
                self._risk_categories.append({
                    "id": c.id,
                    "code": c.code,
                    "disaster_type_id": c.disaster_type_id,
                    "name": c.name,
                    "min_score": c.min_score,
                    "max_score": c.max_score,
                    "recommendation": c.recommendation,
                    "headline": None,
                    "hero_description": None,
                    "color": None,
                    "icon": None,
                    "badge": None
                })

            # Load Regions
            regions = db.query(Region).options(load_only(
                Region.code,
                Region.province,
                Region.city_or_regency,
                Region.disaster_type_id,
                Region.baseline_hazard_score,
            )).all()
            for r in regions:
                code = r.code
                if code not in self._regions:
                    self._regions[code] = []
                self._regions[code].append({
                    "code": r.code,
                    "province": r.province,
                    "city_or_regency": r.city_or_regency,
                    "disaster_type_id": r.disaster_type_id,
                    "baseline_hazard_score": r.baseline_hazard_score,
                    "region_summary": None,
                    "dominant_factor": None
                })

        finally:
            db.close()

    def _load_mitigations_from_csv(self):
        self._mitigations = self._read_csv('mitigations.csv')

    def _load_question_copy_from_csv(self):
        rows = self._read_csv('questions.csv')
        copy_fields = [
            "question_id",
            "disaster_type_id",
            "disaster_code",
            "hvc_category",
            "question_text",
            "weight",
            "indicator_name",
            "short_positive",
            "short_negative",
            "recommendation",
            "maintain_suggestion",
            "priority_level",
            "why_important",
            "benefits",
        ]
        for row in rows:
            code = row.get("question_code")
            if not code:
                continue
            existing = self._questions.setdefault(code, {"code": code})
            for field in copy_fields:
                if row.get(field):
                    existing[field] = row[field]

    def _load_risk_mapping_from_csv(self):
        rows = self._read_csv('risk_level_mapping.csv')
        risk_rows = [
            row for row in rows
            if row.get("component") == "RISK" and row.get("status") == "active"
        ]
        for risk in self._risk_categories:
            level = str(risk.get("name", "")).replace(" ", "_").upper()
            csv_row = next((row for row in risk_rows if row.get("level") == level), None)
            if csv_row:
                risk.update({
                    "headline": csv_row.get("headline") or risk.get("headline"),
                    "hero_description": csv_row.get("hero_description") or risk.get("hero_description"),
                    "color": csv_row.get("color") or risk.get("color"),
                    "icon": csv_row.get("icon") or risk.get("icon"),
                    "badge": csv_row.get("badge") or risk.get("badge"),
                })

    def _load_regional_context_from_csv(self):
        rows = self._read_csv('regional_context_irbi.csv')
        for row in rows:
            key = self._normalize_region_code(row['city_code'])
            self._regional_context[key] = row

    def _normalize_region_code(self, code: str) -> str:
        return str(code or "").strip()

    # ==========================
    # GETTERS (O(1) lookups where possible)
    # ==========================
    
    def get_question(self, question_code: str) -> Dict[str, Any]:
        return self._questions.get(question_code, {})
        
    def get_answer_option(self, question_id: str, mapped_value: float) -> Dict[str, Any]:
        options = self._answer_options.get(str(question_id), [])
        for opt in options:
            if float(opt['mapped_value']) == mapped_value:
                return opt
        return {}

    def get_mitigations_by_disaster_and_risk(self, disaster_code: str, risk_level: str) -> List[Dict[str, Any]]:
        return [
            m for m in self._mitigations 
            if m.get('disaster_code') == disaster_code 
            and m.get('risk_level') == risk_level
            and m.get('status') == 'active'
        ]
        
    def get_mitigations_by_topic(self, reference_topic: str) -> List[Dict[str, Any]]:
        return [
            m for m in self._mitigations
            if m.get('reference_topic') == reference_topic
            and m.get('status') == 'active'
        ]

    def get_regional_context(self, region_code: str) -> Dict[str, Any]:
        key = self._normalize_region_code(region_code)
        if key in self._regional_context:
            return self._regional_context[key]
        compact = key.rstrip("0").rstrip(".")
        return self._regional_context.get(compact, {})

    def get_rules_by_disaster_type(self, disaster_type_id: int) -> List[Dict[str, Any]]:
        return [r for r in self._rules if r["disaster_type_id"] == disaster_type_id]

    def get_risk_category_detail(self, disaster_type_id: int, risk_level: str) -> Dict[str, Any]:
        normalized = str(risk_level or "").replace("_", " ").upper()
        for risk in self._risk_categories:
            risk_name = str(risk.get("name", "")).replace("_", " ").upper()
            if risk.get("disaster_type_id") == disaster_type_id and risk_name == normalized:
                return risk
        return {}

# Inisiasi instance Singleton untuk digunakan di seluruh aplikasi
knowledge_repo = KnowledgeRepository()
