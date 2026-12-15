#!/usr/bin/env python3
"""Run this before you upload an update:  python3 bump-version.py
Adds 1 to the version number in sw.js (1.7.0 -> 1.7.1) so everyone's app shows the "Update now" bar."""
import re, pathlib
f = pathlib.Path(__file__).with_name('sw.js')
s = f.read_text(encoding='utf-8')
m = re.search(r"const VERSION = '(\d+)\.(\d+)\.(\d+)';", s)
if not m:
    raise SystemExit("Could not find the VERSION line in sw.js")
a, b, c = map(int, m.groups())
new = f"{a}.{b}.{c+1}"
f.write_text(s.replace(m.group(0), f"const VERSION = '{new}';"), encoding='utf-8')
print(f"sw.js version: {a}.{b}.{c} -> {new}")
