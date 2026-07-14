from typing import Dict, Any

# Peta semantik ini menghubungkan kode pertanyaan (raw data) menjadi Wawasan (Insights)
# yang bermakna, serta menghubungkannya ke 'reference_topic' yang ada di mitigations.csv
# Ini menghilangkan kebutuhan akan if-else raksasa di dalam Resolver.

SEMANTIC_KNOWLEDGE_GRAPH: Dict[str, Dict[str, Any]] = {
    # ==========================
    # KATEGORI: GEMPA BUMI (1)
    # ==========================
    "GH01": {
        "semantic_topic": "Frekuensi Gempa",
        "threshold": 50, # Nilai mapped_value >= 50 dianggap berisiko/finding
        "trigger_topic": "Kesiapsiagaan Gempa" 
    },
    "GH02": {
        "semantic_topic": "Intensitas Guncangan",
        "threshold": 50,
        "trigger_topic": "Tanggap Darurat Gempa"
    },
    "GH03": {
        "semantic_topic": "Status Kerawanan Wilayah",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Gempa"
    },
    "GH04": {
        "semantic_topic": "Riwayat Kerusakan",
        "threshold": 50,
        "trigger_topic": "Mitigasi Struktural"
    },
    "GV01": {
        "semantic_topic": "Ketahanan Bangunan",
        "threshold": 50, # Semakin tinggi mapped_value = makin rentan (tidak tahan gempa)
        "trigger_topic": "Mitigasi Struktural"
    },
    "GV02": {
        "semantic_topic": "Kepadatan Kelompok Rentan",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Gempa"
    },
    "GC01": {
        "semantic_topic": "Pengetahuan Mitigasi Individu",
        "threshold": 50, # Untuk kapasitas, semakin tinggi mapped_value = makin rendah kapasitasnya (berbahaya)
        "trigger_topic": "Kesiapsiagaan Gempa",
        "invert_capacity": False 
    },
    "GC02": {
        "semantic_topic": "Ketersediaan Fasilitas Evakuasi",
        "threshold": 50,
        "trigger_topic": "Tanggap Darurat Gempa",
        "invert_capacity": False
    },

    # ==========================
    # KATEGORI: BANJIR (2)
    # ==========================
    "BH01": {
        "semantic_topic": "Frekuensi Banjir",
        "threshold": 50,
        "trigger_topic": "Pencegahan Banjir"
    },
    "BH02": {
        "semantic_topic": "Ketinggian Genangan",
        "threshold": 50,
        "trigger_topic": "Evakuasi Banjir"
    },
    "BH03": {
        "semantic_topic": "Jarak ke Sumber Air",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Banjir"
    },
    "BH04": {
        "semantic_topic": "Durasi Genangan",
        "threshold": 50,
        "trigger_topic": "Respon Saat Banjir"
    },
    "BV01": {
        "semantic_topic": "Kepadatan Bangunan Rentan",
        "threshold": 50,
        "trigger_topic": "Pencegahan Banjir"
    },
    "BV02": {
        "semantic_topic": "Kepadatan Kelompok Rentan",
        "threshold": 50,
        "trigger_topic": "Evakuasi Banjir"
    },
    "BC01": {
        "semantic_topic": "Pengetahuan Tanggap Banjir",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Banjir",
        "invert_capacity": False
    },
    "BC02": {
        "semantic_topic": "Peringatan Dini dan Tempat Evakuasi",
        "threshold": 50,
        "trigger_topic": "Evakuasi Banjir",
        "invert_capacity": False
    },

    # ==========================
    # KATEGORI: TANAH LONGSOR (3)
    # ==========================
    "LH01": {
        "semantic_topic": "Frekuensi Longsor",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Longsor"
    },
    "LH02": {
        "semantic_topic": "Kemiringan Lokasi",
        "threshold": 50,
        "trigger_topic": "Mitigasi Lereng"
    },
    "LH03": {
        "semantic_topic": "Hujan Lebat Berkepanjangan",
        "threshold": 50,
        "trigger_topic": "Peringatan Dini Longsor"
    },
    "LH04": {
        "semantic_topic": "Tanda Pergerakan Tanah",
        "threshold": 50,
        "trigger_topic": "Mitigasi Lereng"
    },
    "LV01": {
        "semantic_topic": "Bangunan di Sekitar Lereng",
        "threshold": 50,
        "trigger_topic": "Mitigasi Lereng"
    },
    "LV02": {
        "semantic_topic": "Kelompok Rentan di Area Rawan",
        "threshold": 50,
        "trigger_topic": "Evakuasi Longsor"
    },
    "LC01": {
        "semantic_topic": "Pengetahuan Tanggap Longsor",
        "threshold": 50,
        "trigger_topic": "Kesiapsiagaan Longsor",
        "invert_capacity": False
    },
    "LC02": {
        "semantic_topic": "Jalur Evakuasi Longsor",
        "threshold": 50,
        "trigger_topic": "Evakuasi Longsor",
        "invert_capacity": False
    }
}

def get_semantic_mapping(question_code: str) -> Dict[str, Any]:
    return SEMANTIC_KNOWLEDGE_GRAPH.get(question_code, {})
