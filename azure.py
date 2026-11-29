# Neural voices from Microsoft Azure Speech (ru-RU): Dmitry - narrator, Svetlana - Orbita answers
import json, os, sys, urllib.request
from xml.sax.saxutils import escape
key, region = os.environ['AZURE_SPEECH_KEY'].strip(), os.environ['AZURE_SPEECH_REGION'].strip()
VOICE = {'Pavel': os.environ.get('VOICE_MALE', 'ru-RU-DmitryNeural'), 'Irina': os.environ.get('VOICE_FEMALE', 'ru-RU-SvetlanaNeural')}
os.makedirs('out', exist_ok=True)
for l in json.load(open('lines.json', encoding='utf-8')):
    v = VOICE[l['v']]
    ssml = f"<speak version='1.0' xml:lang='ru-RU'><voice name='{v}'><prosody rate='+6%'>{escape(l['t'])}</prosody></voice></speak>"
    req = urllib.request.Request(f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1', data=ssml.encode('utf-8'), method='POST',
        headers={'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'riff-48khz-16bit-mono-pcm', 'User-Agent': 'orbita'})
    with urllib.request.urlopen(req, timeout=60) as r: data = r.read()
    open(f"out/{l['id']}.wav", 'wb').write(data); print(l['id'], v, len(data))
