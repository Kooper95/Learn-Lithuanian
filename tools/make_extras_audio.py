"""Recordings for the Letters and Songs tabs (docs/extras-data.js), with Microsoft's Lithuanian voices.

    pip install edge-tts
    python tools/make_extras_audio.py

Writes docs/extras-audio/<voice>-<hash>.mp3 for every Lithuanian string, and docs/extras-audio.js, the list
the page reads. Files already made are kept; files no longer used are removed.
"""
import asyncio, hashlib, json, os, re, subprocess, sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / 'docs'
OUT = DOCS / 'extras-audio'
VOICES = {'m': 'lt-LT-LeonasNeural', 'f': 'lt-LT-OnaNeural'}

# The strings, read with node so the data stays in one place.
JS = r"""
global.window = {}; require(process.argv[1]);
const m = new Set(), f = new Set();
for (const g of window.ALPHABET) for (const [, name, , words] of g.items) { m.add(name); words.forEach(([w]) => m.add(w)); }
for (const [lt] of window.READ) m.add(lt);
for (const s of window.SONGS_LT) { s.lines.forEach(([lt]) => f.add(lt)); s.words.forEach(([w]) => m.add(w)); }
console.log(JSON.stringify({ m: [...m], f: [...f] }));
"""
texts = json.loads(subprocess.check_output(['node', '-e', JS, str(DOCS / 'extras-data.js')], text=True))


def name(voice, text):
    return f"{voice}-{hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]}.mp3"


async def make(voice, text, path):
    proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, VOICES[voice], rate='-10%', proxy=proxy).save(str(path))
            return
        except Exception as e:  # network hiccups: try again
            if attempt == 3:
                raise
            await asyncio.sleep(2 + attempt * 3)


async def main():
    OUT.mkdir(exist_ok=True)
    manifest = {'m': {}, 'f': {}}
    todo = []
    for voice, items in texts.items():
        for t in items:
            n = name(voice, t)
            manifest[voice][t] = n
            if not (OUT / n).exists():
                todo.append((voice, t, OUT / n))
    for i, (voice, t, path) in enumerate(todo, 1):
        await make(voice, t, path)
        print(f'{i}/{len(todo)} {voice} {t}', flush=True)
    used = {n for v in manifest.values() for n in v.values()}
    for f in OUT.glob('*.mp3'):
        if f.name not in used:
            f.unlink()
    (DOCS / 'extras-audio.js').write_text(
        '// Made by tools/make_extras_audio.py: the recording of each Letters and Songs string, per voice.\n'
        'window.EXTRAS_AUDIO = ' + json.dumps(manifest, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8')
    print(f"{sum(len(v) for v in manifest.values())} recordings, {len(todo)} new")

asyncio.run(main())
