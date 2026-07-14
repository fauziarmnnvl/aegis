def fuzzify_input(score: float) -> dict[str, float]:
    """
    Menghitung derajat keanggotaan untuk variabel input (0-100).
    Digunakan untuk Bahaya, Kerentanan, dan Kapasitas.
    """
    mu = {"RENDAH": 0.0, "SEDANG": 0.0, "TINGGI": 0.0}

    # RENDAH: linear turun, penuh di <=25, nol di >=50
    if score <= 25:
        mu["RENDAH"] = 1.0
    elif score < 50:
        mu["RENDAH"] = (50 - score) / 25

    # SEDANG: segitiga, puncak di 50
    if 25 < score < 50:
        mu["SEDANG"] = (score - 25) / 25
    elif score == 50:
        mu["SEDANG"] = 1.0
    elif 50 < score < 75:
        mu["SEDANG"] = (75 - score) / 25

    # TINGGI: linear naik, nol di <=50, penuh di >=75
    if 50 < score < 75:
        mu["TINGGI"] = (score - 50) / 25
    elif score >= 75:
        mu["TINGGI"] = 1.0

    return mu


def inverse_output(alpha: float, fuzzy_set: str) -> float:
    """
    Menghitung nilai crisp z dari alpha dan nama himpunan output.
    Semua himpunan output bersifat monoton (syarat Tsukamoto).
    """
    if fuzzy_set == "RENDAH":
        return 30 - (alpha * 20)
    elif fuzzy_set == "SEDANG":
        return 25 + (alpha * 25)
    elif fuzzy_set == "TINGGI":
        return 50 + (alpha * 25)
    elif fuzzy_set == "SANGAT_TINGGI":
        return 70 + (alpha * 30)
    return 0.0


def map_to_category(risk_index: float) -> str:
    """Memetakan indeks risiko (0-100) ke kategori risiko."""
    if risk_index <= 33.29:
        return "RENDAH"
    elif risk_index <= 66.59:
        return "SEDANG"
    elif risk_index <= 85.0:
        return "TINGGI"
    else:
        return "SANGAT_TINGGI"
