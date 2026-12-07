#!/usr/bin/env python3
"""Todo en uno: datos de GitHub -> tarjetas -> banner. Uso: python3 tools/build_all.py [--offline]
--offline usa data/profile.json tal cual (sin llamar a GitHub)."""
import json, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def run(*a): subprocess.run([sys.executable, *a], check=True, cwd=root)
if "--offline" not in sys.argv:
    run("tools/fetch_github.py")
name = json.load(open(os.path.join(root, "data/profile.json"), encoding="utf-8"))["user"]
run("tools/make_cards.py")
run("tools/make_banner.py", "--commits", "data/commits.txt", "--name", name)
print("Listo: assets/banner.svg, about.svg, stats.svg, projects.svg, activity.svg")
