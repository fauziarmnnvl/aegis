import csv
import os

path = 'docs/dataset/regional_context_irbi.csv'
if not os.path.exists(path):
    print('File not found')
else:
    with open(path, 'r', encoding='utf-8-sig') as f:
        reader = list(csv.DictReader(f))
        
    fieldnames = list(reader[0].keys())
    new_cols = ["region_summary", "dominant_factor"]
    for col in new_cols:
        if col not in fieldnames:
            fieldnames.append(col)
            
    for row in reader:
        if "region_summary" not in row:
            row["region_summary"] = ""
        if "dominant_factor" not in row:
            row["dominant_factor"] = ""
            
    with open(path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(reader)
    print("regional_context_irbi.csv updated")
