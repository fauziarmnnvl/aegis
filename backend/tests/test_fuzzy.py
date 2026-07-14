"""Test fuzzy engine with Technical Guide example: H=70, V=65, C=30 -> ~70.45"""
from services.fuzzification import fuzzify_input, inverse_output, map_to_category
from services.tsukamoto_inference import run_tsukamoto
from services.knowledge_repository import knowledge_repo

# Pastikan DB diload agar knowledge_repo punya data
if not knowledge_repo._rules:
    knowledge_repo.load_all()

# Test fuzzification
h_mu = fuzzify_input(70)
v_mu = fuzzify_input(65)
c_mu = fuzzify_input(30)
print("=== Fuzzification ===")
print(f"H=70 -> RENDAH={h_mu['RENDAH']:.2f} SEDANG={h_mu['SEDANG']:.2f} TINGGI={h_mu['TINGGI']:.2f}")
print(f"V=65 -> RENDAH={v_mu['RENDAH']:.2f} SEDANG={v_mu['SEDANG']:.2f} TINGGI={v_mu['TINGGI']:.2f}")
print(f"C=30 -> RENDAH={c_mu['RENDAH']:.2f} SEDANG={c_mu['SEDANG']:.2f} TINGGI={c_mu['TINGGI']:.2f}")

# Test inverse output
print()
print("=== Inverse Output ===")
print(f"alpha=0.20 TINGGI -> z={inverse_output(0.20, 'TINGGI'):.2f}")
print(f"alpha=0.20 SEDANG -> z={inverse_output(0.20, 'SEDANG'):.2f}")
print(f"alpha=0.40 SANGAT_TINGGI -> z={inverse_output(0.40, 'SANGAT_TINGGI'):.2f}")

# Build rules for GEMPA (dtid = 1)
rules_config = knowledge_repo.get_rules_by_disaster_type(1)
print(f"DEBUG: Found {len(rules_config)} rules for dtid 1")
print(f"DEBUG first rule: {rules_config[0]}")
rule_list = []
for r in rules_config:
    rule_list.append({
        "code": r["code"],
        "bahaya": r["bahaya_set"],
        "kerentanan": r["kerentanan_set"],
        "kapasitas": r["kapasitas_set"],
        "output": r["output_name"],
    })

# Run inference
result = run_tsukamoto(70, 65, 30, rule_list)
print()
print("=== Tsukamoto Inference ===")
print(f"Risk Index: {result['risk_index']}")
print(f"Category  : {map_to_category(result['risk_index'])}")
print(f"Active rules: {len(result['active_rules'])}")

print()
print("=== Active Rules Details ===")
for ar in result["active_rules"]:
    print(f"  {ar['code']}: alpha={ar['alpha']:.4f}, z={ar['z']:.2f}")

# Verify expected result from Technical Guide vs Final Dataset
expected = 70.45
actual = result["risk_index"]
print()
print(f"Expected: {expected}, Actual: {actual}, Diff: {abs(actual - expected):.2f}")
assert abs(actual - expected) < 1.0, f"Fuzzy engine mismatch! Expected ~{expected}, got {actual}"
print("[OK] Fuzzy engine verified correctly!")
