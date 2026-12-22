#!/usr/bin/env python3
"""Drop findings whose quote is not a verbatim substring of the batch transcript they cite.
usage: verify.py findings.json batch_dir > verified.json"""
import json, sys, re
SECRET = re.compile(r"AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|xox[abp]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{12,}|eyJ[A-Za-z0-9_-]{20,}|-----BEGIN")
norm = lambda s: re.sub(r"\s+", " ", s).strip().lower()
findings, d = json.load(open(sys.argv[1])), sys.argv[2]
texts = {}
kept = []
for f in findings:
    b = f.get("batch")
    if b not in texts:
        try: texts[b] = norm(open(f"{d}/{b}").read())
        except OSError: texts[b] = ""
    if SECRET.search(f.get("quote", "")) or SECRET.search(f.get("what_happened", "")):
        continue  # never carry a credential into the report
    if norm(f.get("quote", "")) and norm(f["quote"]) in texts[b]:
        kept.append(f)
print(json.dumps(kept, indent=1))
print(f"kept {len(kept)} of {len(findings)}", file=sys.stderr)
