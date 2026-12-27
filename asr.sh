#!/bin/bash
# тестовые фразы для проверки распознавания команд Орбиты (разные голоса, в т.ч. с акцентом)
set -e
pip install -q edge-tts
mkdir -p out
python3 - <<'PY'
import json, subprocess
for l in json.load(open('lines.json', encoding='utf-8')):
    r = subprocess.run(['edge-tts', '--voice', l['voice'], '--text', l['t'], '--write-media', f"out/{l['id']}.mp3"])
    print(l['id'], l['voice'], r.returncode)
PY
cp lines.json out/
