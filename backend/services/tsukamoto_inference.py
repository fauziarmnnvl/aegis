from services.fuzzification import fuzzify_input, inverse_output


def run_tsukamoto(
    h_score: float,
    v_score: float,
    c_score: float,
    rules: list[dict],
) -> dict:
    """
    Menjalankan inferensi Tsukamoto.

    rules: list of {
        "bahaya": "RENDAH"|"SEDANG"|"TINGGI",
        "kerentanan": "RENDAH"|"SEDANG"|"TINGGI",
        "kapasitas": "RENDAH"|"SEDANG"|"TINGGI",
        "output": "RENDAH"|"SEDANG"|"TINGGI"|"SANGAT_TINGGI",
        "code": str
    }

    Returns: {
        "risk_index": float,
        "active_rules": [{"code", "alpha", "z"}]
    }
    """
    mu_h = fuzzify_input(h_score)
    mu_v = fuzzify_input(v_score)
    mu_c = fuzzify_input(c_score)

    active_rules = []
    sum_alpha_z = 0.0
    sum_alpha = 0.0

    for rule in rules:
        alpha = min(
            mu_h.get(rule["bahaya"], 0.0),
            mu_v.get(rule["kerentanan"], 0.0),
            mu_c.get(rule["kapasitas"], 0.0),
        )
        if alpha > 0:
            z = inverse_output(alpha, rule["output"])
            sum_alpha_z += alpha * z
            sum_alpha += alpha
            active_rules.append({
                "code": rule["code"],
                "alpha": round(alpha, 4),
                "z": round(z, 2),
            })

    risk_index = round(sum_alpha_z / sum_alpha, 2) if sum_alpha > 0 else 0.0

    return {
        "risk_index": risk_index,
        "active_rules": active_rules,
    }
