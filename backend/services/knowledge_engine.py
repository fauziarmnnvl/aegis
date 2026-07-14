
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from services.knowledge_repository import KnowledgeRepository
from services.semantic_mapping import get_semantic_mapping

# ==========================================
# DOMAIN MODELS FOR RESULT INTELLIGENCE
# ==========================================

class AssessmentContext(BaseModel):
    """Satu-satunya sumber data bersama (Single Source of Truth) untuk proses reasoning."""
    assessment_id: str
    region_code: str
    disaster_type_id: int
    disaster_name: str
    answers: List[Dict[str, Any]]
    mapped_answers: Dict[str, Any]
    hvc_scores: Dict[str, float]
    active_rules: List[Dict[str, Any]]
    risk_score: float
    risk_category: str
    
class RegionalInsight(BaseModel):
    baseline_hazard: str
    historical_notes: List[str]
    title: str
    summary: str

class Finding(BaseModel):
    category: str
    semantic_topic: str
    title: str
    description: str
    explanation_role: str
    severity: float
    source_question: str
    source_answer: str
    suggestion: Optional[str] = None
    
class Mitigation(BaseModel):
    semantic_key: str
    title: str
    why_important: str
    benefits: str
    first_step: str
    priority: int
    source_finding: Optional[str] = None

class Summary(BaseModel):
    hero_narrative: str
    executive_summary: str

class ResultIntelligence(BaseModel):
    risk_level: str
    risk_score: float
    regional_context: RegionalInsight
    key_findings: List[Finding]
    protective_factors: List[Finding]
    priority_mitigations: List[Mitigation]
    summary: Summary

def _title_case_indonesia(value: str) -> str:
    small_words = {"dan", "di", "ke", "dari"}
    words = str(value or "").replace("_", " ").lower().split()
    return " ".join(word if word in small_words else word.capitalize() for word in words)

def _risk_label(value: str) -> str:
    normalized = str(value or "").strip().upper()
    labels = {
        "RENDAH": "Rendah",
        "SEDANG": "Sedang",
        "TINGGI": "Tinggi",
        "SANGAT TINGGI": "Sangat Tinggi",
    }
    return labels.get(normalized, _title_case_indonesia(value))

def _score_band(score: float) -> str:
    if score >= 80:
        return "Sangat tinggi"
    if score >= 65:
        return "Tinggi"
    if score >= 45:
        return "Sedang"
    if score >= 25:
        return "Rendah"
    return "Sangat rendah"

def _category_label(category: str) -> str:
    labels = {
        "HAZARD": "Kondisi bahaya",
        "VULNERABILITY": "Kerentanan",
        "CAPACITY": "Kesiapsiagaan",
        "BAHAYA": "Kondisi bahaya",
        "KERENTANAN": "Kerentanan",
        "KAPASITAS": "Kesiapsiagaan",
    }
    return labels.get(str(category or "").upper(), "Kondisi")

def _human_answer(answer: str) -> str:
    replacements = {
        "Tidak Pernah": "Hampir tidak pernah",
        "Hampir Tidak Terasa": "Hampir tidak terasa",
        "Getaran Ringan": "Getarannya ringan",
        "Getaran Sedang": "Getarannya sedang",
        "Getaran Kuat": "Getarannya kuat",
        "Sangat Kuat hingga Sulit Berdiri": "Sangat kuat, bahkan bisa menyulitkan berdiri",
        "Sangat Sedikit": "Hampir tidak ada",
        "Sedang": "Cukup banyak",
        "Tidak Tahu": "Belum tahu",
        "Kurang Tahu": "Masih kurang tahu",
        "Cukup Tahu": "Cukup tahu",
        "Sangat Paham": "Sangat paham",
        "Tidak Ada": "Belum tersedia",
    }
    return replacements.get(answer, answer)

def _finding_description(topic: str, answer: str, score: float, role: str, category: str) -> str:
    band = _score_band(score).lower()
    topic_lower = topic.lower()
    answer_text = _human_answer(answer).lower()
    if role == "PROTECTIVE_FACTOR":
        if str(category).upper() == "CAPACITY":
            return f"Jawaban Anda menunjukkan {topic_lower} berada pada tingkat {band}. Ini membantu memperkuat kesiapan karena kondisinya: {answer_text}."
        return f"Pada aspek {topic_lower}, kondisinya relatif terkendali ({answer_text}). Faktor ini membantu menahan kenaikan risiko."
    if role == "PREPAREDNESS_GAP":
        return f"Aspek {topic_lower} masih perlu diperkuat. Jawaban Anda ({answer_text}) memberi kontribusi skor {score:.0f}, sehingga kesiapan praktis perlu ditingkatkan."
    return f"Aspek {topic_lower} menjadi perhatian karena jawaban Anda menunjukkan kondisi {answer_text}. Kontribusinya berada pada kategori {band} dengan skor {score:.0f}."

def _mitigation_reason(finding_title: str) -> str:
    if not finding_title or finding_title == "General Risk Level":
        return "Langkah ini disarankan sebagai tindakan dasar yang relevan dengan tingkat risiko wilayah Anda."
    return f"Langkah ini diprioritaskan karena berkaitan langsung dengan {finding_title.lower()} yang muncul dalam penilaian Anda."

def _regional_notes(city: str, province: str, disaster: str, risk_class: str) -> List[str]:
    disaster_upper = disaster.upper()
    notes = []
    if disaster_upper == "GEMPA":
        notes = [
            "Perhatikan kondisi bangunan, jalur keluar, dan titik kumpul keluarga.",
            "Wilayah dengan tingkat kerawanan tinggi menurut data IRBI BNPB perlu memiliki rencana evakuasi yang terstruktur dengan baik.",
        ]
        if "sumatera" in province.lower() or province.lower() in {"aceh", "bengkulu", "lampung"}:
            notes.insert(0, "Berada di kawasan yang dipengaruhi aktivitas tektonik Sumatera.")
        if any(word in city.lower() for word in ["padang", "mentawai", "pesisir", "pariaman", "bengkulu"]):
            notes.insert(0, "Kedekatan dengan zona subduksi barat Sumatera membuat kesiapan gempa dan tsunami perlu diperhatikan.")
    elif disaster_upper == "BANJIR":
        notes = [
            "Perhatikan drainase, riwayat genangan, dan akses menuju lokasi aman saat hujan ekstrem.",
            "Wilayah dengan tingkat kerawanan tinggi menurut data IRBI BNPB perlu memiliki informasi peringatan dini yang mudah diakses warga.",
        ]
    elif disaster_upper == "LONGSOR":
        notes = [
            "Perhatikan lereng, retakan tanah, saluran air di tebing, dan perubahan kecil setelah hujan panjang.",
            "Wilayah dengan tingkat kerawanan tinggi menurut data IRBI BNPB perlu memastikan rute evakuasi tidak melewati area rawan longsor.",
        ]
    else:
        notes = ["Data kerawanan wilayah dari IRBI BNPB membantu kami memahami paparan risiko awal di lingkungan Anda."]

    if risk_class.upper() == "RENDAH":
        notes.append("Tingkat kerawanan wilayah yang rendah bukan berarti bebas dari bahaya; kesiapan dasar tetap sangat dibutuhkan.")
    return notes

# ==========================================
# RESOLVERS / BUILDERS (COMPOSITION)
# ==========================================

class RegionalContextResolver:
    """Bertanggung jawab memproses data kontekstual dari IRBI via Repository."""
    def __init__(self, repository: KnowledgeRepository):
        self.repository = repository

    def resolve(self, ctx: AssessmentContext) -> RegionalInsight:
        context_data = self.repository.get_regional_context(ctx.region_code)
        if not context_data:
            return RegionalInsight(
                baseline_hazard="Belum tersedia",
                historical_notes=["Data IRBI untuk wilayah ini belum ditemukan dalam basis pengetahuan Aegis."],
                title="Konteks Wilayah Belum Lengkap",
                summary="Aegis tetap menghitung risiko dari jawaban Anda, tetapi belum bisa menambahkan konteks IRBI spesifik untuk wilayah ini."
            )
        
        # Mapping kolom sesuai tipe bencana
        if ctx.disaster_type_id == 1 or ctx.disaster_name == "GEMPA":
            kelas_irbi = context_data.get('earthquake_class', 'Sedang')
            baseline = context_data.get('earthquake_score', '0')
        elif ctx.disaster_type_id == 2 or ctx.disaster_name == "BANJIR":
            kelas_irbi = context_data.get('flood_class', 'Sedang')
            baseline = context_data.get('flood_score', '0')
        else:
            kelas_irbi = context_data.get('multi_hazard_class', 'Sedang')
            baseline = context_data.get('multi_hazard_score', '0')
        
        city = _title_case_indonesia(context_data.get('city_name', 'Wilayah ini'))
        province = _title_case_indonesia(context_data.get('province_name', ''))
        kelas_label = _risk_label(kelas_irbi)
        title = f"{city}, Provinsi {province}" if province else city
        summary = context_data.get('region_summary')
        if not summary:
            summary = (
                f"Kondisi wilayah {city} juga menjadi salah satu faktor yang dipertimbangkan dalam assessment ini. "
                f"Informasi tersebut diperoleh dari data kerawanan wilayah IRBI BNPB sehingga hasil yang diberikan "
                f"lebih sesuai dengan kondisi lingkungan sekitar."
            )
        notes = _regional_notes(city, province, ctx.disaster_name, str(kelas_irbi))
        dom_factor = context_data.get('dominant_factor')
        if dom_factor:
            notes.insert(0, f"Faktor dominan pemicu kerentanan wilayah ini adalah {dom_factor.lower()}.")
        notes.append(f"Sumber rujukan: {context_data.get('reference', 'IRBI BNPB')}.")
        
        return RegionalInsight(
            baseline_hazard=kelas_label,
            historical_notes=notes,
            title=title,
            summary=summary
        )

class FindingBuilder:
    """Bertanggung jawab mengekstrak insight spesifik dari jawaban pengguna."""
    def __init__(self, repository: KnowledgeRepository):
        self.repository = repository

    def build(self, ctx: AssessmentContext) -> List[Finding]:
        findings = []
        for ans in ctx.answers:
            qid = ans.get('question_id')
            q_code = ans.get('question_code')
            mapped_val = ctx.mapped_answers.get(q_code, 0.0)
            
            question_data = self.repository.get_question(q_code)
            answer_data = self.repository.get_answer_option(qid, mapped_val)
            
            mapping = get_semantic_mapping(q_code)
            if not mapping or not question_data:
                continue
                
            semantic_topic = mapping.get('semantic_topic', q_code)
            threshold = mapping.get('threshold', 50)
            category = question_data.get('hvc_category', 'UNKNOWN')
            answer_label = _human_answer(answer_data.get('option_label', str(ans.get('answer_value'))))
            
            # Tentukan Role
            role = "CONTEXT_ONLY"
            if category in ["HAZARD", "VULNERABILITY"]:
                if mapped_val >= 70:
                    role = "PRIMARY_DRIVER"
                elif mapped_val >= 50:
                    role = "SECONDARY_DRIVER"
                else:
                    role = "PROTECTIVE_FACTOR"
            elif category == "CAPACITY":
                if mapped_val >= 50:
                    role = "PROTECTIVE_FACTOR"
                else:
                    role = "PREPAREDNESS_GAP"

            # Gunakan data dari dataset!
            indicator_name = question_data.get('indicator_name') or semantic_topic
            if role == "PROTECTIVE_FACTOR":
                desc = question_data.get('short_positive')
            else:
                desc = question_data.get('short_negative')
            if not desc:
                desc = _finding_description(indicator_name, answer_label, mapped_val, role, category)
                
            suggestion = question_data.get('maintain_suggestion') if role == "PROTECTIVE_FACTOR" else question_data.get('recommendation')

            findings.append(Finding(
                category=_category_label(category),
                semantic_topic=indicator_name,
                title=indicator_name,
                description=desc,
                explanation_role=role,
                severity=mapped_val,
                source_question=question_data.get('question_text', ''),
                source_answer=answer_label,
                suggestion=suggestion
            ))
            
        return findings

class MitigationResolver:
    """Bertanggung jawab mengaitkan finding/kerentanan dengan tindakan mitigasi spesifik."""
    def __init__(self, repository: KnowledgeRepository):
        self.repository = repository

    def resolve(self, findings: List[Finding], ctx: AssessmentContext) -> List[Mitigation]:
        mitigations = []
        seen_topics = set()
        
        for ans in ctx.answers:
            q_code = ans.get('question_code')
            mapped_val = ctx.mapped_answers.get(q_code, 0.0)
            question_data = self.repository.get_question(q_code)
            
            if not question_data: continue
            category = question_data.get('hvc_category', 'UNKNOWN')
            
            is_bad = False
            if category in ["HAZARD", "VULNERABILITY"] and mapped_val >= 50:
                is_bad = True
            elif category == "CAPACITY" and mapped_val < 50:
                is_bad = True
                
            if is_bad:
                indicator_name = question_data.get('indicator_name') or q_code
                recommendation = question_data.get('recommendation')
                if recommendation and indicator_name not in seen_topics:
                    priority_level_str = question_data.get('priority_level', 'Sedang').lower()
                    priority_num = 1 if 'sangat tinggi' in priority_level_str else 2 if 'tinggi' in priority_level_str else 3
                    
                    mitigations.append(Mitigation(
                        semantic_key=q_code,
                        title=indicator_name,
                        why_important=question_data.get('why_important') or question_data.get('short_negative') or _mitigation_reason(indicator_name),
                        benefits=question_data.get('benefits') or "",
                        first_step=recommendation,
                        priority=priority_num,
                        source_finding=indicator_name
                    ))
                    seen_topics.add(indicator_name)
        
        # Tambahan mitigasi umum berdasarkan risk level jika kurang dari 3
        if len(mitigations) < 3:
            general = self.repository.get_mitigations_by_disaster_and_risk(ctx.disaster_name, ctx.risk_category)
            for m_data in general:
                if m_data.get('reference_topic') not in seen_topics:
                    mitigations.append(Mitigation(
                        semantic_key=m_data.get('reference_topic', 'Umum'),
                        title=m_data.get('title', ''),
                        why_important=m_data.get('why_important') or _mitigation_reason(""),
                        benefits=m_data.get('benefits') or "",
                        first_step=m_data.get('description', ''),
                        priority=int(m_data.get('priority', 99)),
                        source_finding="Rekomendasi tingkat risiko"
                    ))
                    seen_topics.add(m_data.get('reference_topic'))
                    
        return mitigations

class RecommendationResolver:
    """Bertanggung jawab mengurutkan dan memprioritaskan tindakan mitigasi."""
    def resolve(self, mitigations: List[Mitigation], ctx: AssessmentContext) -> List[Mitigation]:
        # Deduplikasi berdasarkan title
        unique_mitigations = []
        seen = set()
        for m in mitigations:
            if m.title not in seen:
                seen.add(m.title)
                unique_mitigations.append(m)
                
        # Sorting berdasarkan priority (angka lebih kecil = prioritas lebih tinggi)
        unique_mitigations.sort(key=lambda x: x.priority)
        return unique_mitigations

class SummaryBuilder:
    """Bertanggung jawab merakit narasi (Explanation) berdasar kompilasi findings dan mitigations."""
    def build(self, ctx: AssessmentContext, findings: List[Finding], mitigations: List[Mitigation], regional: RegionalInsight) -> Summary:
        drivers = [f.title.lower() for f in findings if f.explanation_role in ["PRIMARY_DRIVER", "PREPAREDNESS_GAP"]]
        strengths = [f.title.lower() for f in findings if f.explanation_role == "PROTECTIVE_FACTOR"]
        risk_label = _risk_label(ctx.risk_category).lower()
        disaster = ctx.disaster_name.lower()
        
        if not drivers:
            hero = (
                f"Berdasarkan jawaban Anda, risiko {disaster} di wilayah ini tergolong {risk_label}. "
                f"Kondisi utama terlihat cukup terkendali, terutama karena beberapa faktor kesiapan sudah membantu menahan kenaikan risiko."
            )
        elif len(drivers) == 1:
            hero = (
                f"Berdasarkan jawaban Anda, risiko {disaster} di wilayah ini tergolong {risk_label}. "
                f"Faktor yang paling perlu diperhatikan adalah {drivers[0]}, sementara konteks wilayah tetap dibaca bersama data IRBI."
            )
        else:
            hero = (
                f"Berdasarkan jawaban Anda, risiko {disaster} di wilayah ini tergolong {risk_label}. "
                f"Pendorong utamanya adalah {drivers[0]} dan {drivers[1]}, sehingga perbaikan sebaiknya dimulai dari dua aspek tersebut."
            )

        exec_summary = (
            f"Indeks risiko berada di {ctx.risk_score:.1f} dari 100, dengan kategori {risk_label}. "
        )
        if strengths:
            exec_summary += f"Kekuatan yang sudah membantu adalah {strengths[0]}. "
        if mitigations:
            exec_summary += f"Prioritas pertama yang disarankan adalah {mitigations[0].title.lower()}."

        return Summary(
            hero_narrative=hero,
            executive_summary=exec_summary
        )

# ==========================================
# MAIN KNOWLEDGE ENGINE ORCHESTRATOR
# ==========================================

class KnowledgeEngine:
    """
    Pusat penalaran (Reasoning) yang berjalan SETELAH inferensi Fuzzy Tsukamoto.
    """
    def __init__(
        self,
        regional_resolver: RegionalContextResolver,
        finding_builder: FindingBuilder,
        mitigation_resolver: MitigationResolver,
        recommendation_resolver: RecommendationResolver,
        summary_builder: SummaryBuilder
    ):
        self.regional_resolver = regional_resolver
        self.finding_builder = finding_builder
        self.mitigation_resolver = mitigation_resolver
        self.recommendation_resolver = recommendation_resolver
        self.summary_builder = summary_builder

    def generate_intelligence(self, ctx: AssessmentContext) -> ResultIntelligence:
        # 1. Resolve Regional Context
        regional_insight = self.regional_resolver.resolve(ctx)
        
        # 2. Build Findings based on answers
        findings = self.finding_builder.build(ctx)
        
        # 3. Categorize findings
        key_findings = [f for f in findings if f.explanation_role in ["PRIMARY_DRIVER", "PREPAREDNESS_GAP", "SECONDARY_DRIVER"]]
        protective_factors = [f for f in findings if f.explanation_role == "PROTECTIVE_FACTOR"]
        
        # 4. Resolve Mitigations linked to findings
        raw_mitigations = self.mitigation_resolver.resolve(findings, ctx)
        
        # 5. Prioritize Mitigations
        priority_mitigations = self.recommendation_resolver.resolve(raw_mitigations, ctx)
        
        # 6. Build Narrative Summary
        summary = self.summary_builder.build(ctx, findings, priority_mitigations, regional_insight)
        
        # 7. Construct final ResultIntelligence
        return ResultIntelligence(
            risk_level=ctx.risk_category,
            risk_score=ctx.risk_score,
            regional_context=regional_insight,
            key_findings=key_findings,
            protective_factors=protective_factors,
            priority_mitigations=priority_mitigations,
            summary=summary
        )

# ==========================================
# FACTORY / DEPENDENCY INJECTION
# ==========================================

def get_knowledge_engine(repository: KnowledgeRepository) -> KnowledgeEngine:
    return KnowledgeEngine(
        regional_resolver=RegionalContextResolver(repository),
        finding_builder=FindingBuilder(repository),
        mitigation_resolver=MitigationResolver(repository),
        recommendation_resolver=RecommendationResolver(),
        summary_builder=SummaryBuilder()
    )
