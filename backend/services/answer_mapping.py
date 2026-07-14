def calculate_hvc_scores(
    answers: list[dict],
    questions_meta: list[dict],
    baseline_hazard: float | None = None,
) -> dict:
    """
    Menghitung skor Bahaya, Kerentanan, Kapasitas dari jawaban user.
    baseline_hazard: skor dari lookup table wilayah (0-100), opsional.
    """
    groups = {"HAZARD": [], "VULNERABILITY": [], "CAPACITY": []}

    meta_map = {q["id"]: {"category": q["hvc_category"], "weight": q.get("weight", 1.0)} for q in questions_meta}
    
    for ans in answers:
        meta = meta_map.get(ans["question_id"])
        if meta and meta["category"] in groups:
            groups[meta["category"]].append({
                "value": ans["selected_option_value"],
                "weight": meta["weight"]
            })

    def weighted_average(items):
        if not items:
            return 50.0
        total_weight = sum(item["weight"] for item in items)
        if total_weight == 0:
            return 50.0
        return sum(item["value"] * item["weight"] for item in items) / total_weight

    h_from_questions = weighted_average(groups["HAZARD"])
    v_score = weighted_average(groups["VULNERABILITY"])
    c_score = weighted_average(groups["CAPACITY"])

    # Gabung dengan baseline wilayah untuk Bahaya (rata-rata 80% user, 20% IRBI)
    if baseline_hazard is not None:
        h_score = (h_from_questions * 0.8) + (baseline_hazard * 0.2)
    else:
        h_score = h_from_questions

    return {
        "h_score": round(h_score, 2),
        "v_score": round(v_score, 2),
        "c_score": round(c_score, 2),
    }
