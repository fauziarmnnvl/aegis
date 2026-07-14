import csv
import os

path = 'docs/dataset/risk_level_mapping.csv'
if not os.path.exists(path):
    print('File not found')
else:
    with open(path, 'r', encoding='utf-8-sig') as f:
        reader = list(csv.DictReader(f))
        
    fieldnames = list(reader[0].keys())
    new_cols = ["headline", "hero_description", "color", "icon", "badge"]
    for col in new_cols:
        if col not in fieldnames:
            fieldnames.append(col)
            
    # Add empty values for existing rows
    for row in reader:
        for col in new_cols:
            if col not in row:
                row[col] = ""
                
    # Define new RISK rows
    risk_rows = [
        {
            "component": "RISK",
            "level": "RENDAH",
            "min_score": "0",
            "max_score": "33.29",
            "description": "Risiko bencana tergolong rendah.",
            "status": "active",
            "headline": "Kondisi Aman Terkendali",
            "hero_description": "Hasil analisis menunjukkan bahwa wilayah ini memiliki ketahanan yang sangat baik terhadap potensi bencana.",
            "color": "emerald",
            "icon": "ShieldCheck",
            "badge": "Risiko Rendah"
        },
        {
            "component": "RISK",
            "level": "SEDANG",
            "min_score": "33.3",
            "max_score": "66.59",
            "description": "Risiko bencana tergolong sedang.",
            "status": "active",
            "headline": "Tetap Waspada",
            "hero_description": "Terdapat beberapa faktor risiko yang perlu mendapat perhatian agar tidak berkembang menjadi ancaman serius.",
            "color": "amber",
            "icon": "AlertCircle",
            "badge": "Risiko Sedang"
        },
        {
            "component": "RISK",
            "level": "TINGGI",
            "min_score": "66.6",
            "max_score": "85.0",
            "description": "Risiko bencana tergolong tinggi.",
            "status": "active",
            "headline": "Perhatian Ekstra Diperlukan",
            "hero_description": "Ketahanan wilayah cukup rentan terhadap ancaman bencana. Diperlukan tindakan perbaikan secepatnya.",
            "color": "orange",
            "icon": "AlertTriangle",
            "badge": "Risiko Tinggi"
        },
        {
            "component": "RISK",
            "level": "SANGAT_TINGGI",
            "min_score": "85.01",
            "max_score": "100",
            "description": "Risiko bencana tergolong sangat tinggi.",
            "status": "active",
            "headline": "Tindakan Darurat Diperlukan",
            "hero_description": "Kondisi saat ini sangat berbahaya dan membutuhkan intervensi mitigasi menyeluruh dengan segera.",
            "color": "rose",
            "icon": "OctagonAlert",
            "badge": "Sangat Berbahaya"
        }
    ]
    
    # Filter out existing RISK rows if they exist
    reader = [r for r in reader if r["component"] != "RISK"]
    
    # Append new rows
    for row in risk_rows:
        reader.append(row)
        
    with open(path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(reader)
    print("risk_level_mapping.csv updated")
