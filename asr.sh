#!/bin/bash
set -e
pip install -q edge-tts
mkdir -p out
python3 - <<'PY'
import json, subprocess, time, os
for l in json.load(open('lines.json', encoding='utf-8')):
    f = f"out/{l['id']}.mp3"
    for k in range(2):
        try:
            r = subprocess.run(['edge-tts', '--voice', l['voice'], '--text', l['t'], '--write-media', f], timeout=25)
        except subprocess.TimeoutExpired:
            continue
        if r.returncode == 0 and os.path.exists(f) and os.path.getsize(f) > 1000: break
        time.sleep(2)
    print(l['id'], os.path.getsize(f) if os.path.exists(f) else 0)
    time.sleep(0.3)
PY
cp lines.json out/
