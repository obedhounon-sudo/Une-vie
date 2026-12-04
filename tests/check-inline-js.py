#!/usr/bin/env python3
"""Extract inline JavaScript from index.html and ask Node.js to parse it."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

html_path = Path(__file__).resolve().parents[1] / "index.html"
html = html_path.read_text(encoding="utf-8")
scripts = re.findall(r"<script(?:\\s[^>]*)?>([\\s\\S]*?)</script>", html, flags=re.IGNORECASE)
if not scripts:
    print("ERROR: no inline script found in index.html", file=sys.stderr)
    sys.exit(1)
node = shutil.which("node")
if not node:
    print("ERROR: Node.js is required for the JavaScript syntax check", file=sys.stderr)
    sys.exit(1)
checked = 0
with tempfile.TemporaryDirectory() as tmp:
    for index, source in enumerate(scripts, start=1):
        if not source.strip():
            continue
        js_path = Path(tmp) / f"inline-{index}.js"
        js_path.write_text(source, encoding="utf-8")
        result = subprocess.run([node, "--check", str(js_path)], text=True)
        if result.returncode:
            sys.exit(result.returncode)
        checked += 1
print(f"OK: JavaScript syntax valid ({checked} inline script(s)).")
