# ElevenLabs (eleven_multilingual_v2): male voice - narrator, female - Orbita answers
import json, os, urllib.request, subprocess
key = os.environ['ELEVENLABS_API_KEY'].strip()
H = {'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}
os.makedirs('out', exist_ok=True)
# list of available voices (for choosing)
try:
    req = urllib.request.Request('https://api.elevenlabs.io/v1/voices', headers={'xi-api-key': key})
    vs = json.load(urllib.request.urlopen(req, timeout=30))['voices']
    open('out/voices.txt', 'w').write('\n'.join(f"{v['voice_id']} | {v['name']} | {v.get('labels', {})}" for v in vs))
except Exception as e:
    print('voices list:', e)
VOICE = {'Pavel': os.environ.get('VOICE_MALE') or 'pNInz6obpgDQGcFmaJgB', 'Irina': os.environ.get('VOICE_FEMALE') or 'EXAVITQu4vr4xnSDxMaL'}
for l in json.load(open('lines.json', encoding='utf-8')):
    body = json.dumps({'text': l['t'], 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru',
                       'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True}}).encode()
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[l['v']]}?output_format=mp3_44100_128"
    try:
        data = urllib.request.urlopen(urllib.request.Request(url, data=body, headers=H, method='POST'), timeout=90).read()
    except urllib.error.HTTPError as e:
        if e.code == 400:  # some plans/models do not accept language_code
            b2 = json.loads(body); b2.pop('language_code'); data = urllib.request.urlopen(urllib.request.Request(url, data=json.dumps(b2).encode(), headers=H, method='POST'), timeout=90).read()
        else:
            print('ERROR', e.code, e.read()[:300]); raise
    open(f"out/{l['id']}.mp3", 'wb').write(data)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f"out/{l['id']}.mp3", f"out/{l['id']}.wav"], check=True)
    os.remove(f"out/{l['id']}.mp3"); print(l['id'], VOICE[l['v']], len(data))
