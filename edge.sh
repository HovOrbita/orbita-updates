#!/bin/bash
# Нейронные голоса Microsoft (Дмитрий — рассказчик, Светлана — ответы Орбиты), бесплатно, без регистрации
set -e
pip install -q edge-tts
mkdir -p out
python3 - <<'PY'
import json, subprocess
V = {'Pavel': 'ru-RU-DmitryNeural', 'Irina': 'ru-RU-SvetlanaNeural'}
for l in json.load(open('lines.json', encoding='utf-8')):
    subprocess.run(['edge-tts', '--voice', V[l['v']], '--rate=+8%', '--text', l['t'], '--write-media', f"out/{l['id']}.mp3"], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f"out/{l['id']}.mp3", f"out/{l['id']}.wav"], check=True)
    print(l['id'], V[l['v']])
PY
rm -f out/*.mp3
