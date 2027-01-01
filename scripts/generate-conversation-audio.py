"""Produce only the public conversation lesson recordings; never read learner data.
Run python scripts/generate-conversation-audio.py from a machine with Node, ffmpeg,
edge-tts and lameenc (same local tool folders as generate-dialogue-lesson-audio.py).
Bump the asset folder in both producer and player if replacing published MP3s.
"""
from array import array
import asyncio
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

TOOLS = Path.home() / ".codex" / "tools"
sys.path[:0] = [str(TOOLS / "toeic-edge-tts"), str(TOOLS / "toeic-audio-encoder")]
import edge_tts
import lameenc

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "codex" / "audio" / "conversations-v1"
CACHE = Path(tempfile.gettempdir()) / "well-said-city-lines"
VOICES = {
    "en-GB": {"M": "en-GB-RyanNeural", "W": "en-GB-SoniaNeural"},
    "en-US": {"M": "en-US-GuyNeural", "W": "en-US-AriaNeural", "W2": "en-US-JennyNeural", "M2": "en-US-ChristopherNeural"},
}
# Measured active speech levels vary between voices. Use a small
# fixed trim per voice, preserving the dynamics within each line.
GAIN_DB = {"en-GB": {"M": 1, "W": -1.5}, "en-US": {"M": -0.5, "W": 0.5, "W2": 0, "M2": 0}}
# Spoken spelling only. The displayed lesson and its transcript stay untouched.
PRONUNCIATION = {
    "Taipei 101": "Taipei one oh one",
    "Xiangshan": "Shyang Shan",
    "Xintiandi": "Shin Tien Dee",
    "shikumen": "shih koo men",
    "shengjian": "shung jyen",
    "Suzhou": "Soo Joe",
    "dan bing": "dahn bing",
    "kopi O": "kopi oh",
    "TST": "T S T",
}

def plan():
    source = """
    import {recordingScripts,conversationLocale,conversationRole} from './codex/js/conversations.js';
    console.log(JSON.stringify(recordingScripts.map(l=>({
      id:l.id,locale:conversationLocale(l),lines:[...l.lines.map(([en])=>en),l.example],
      roles:[...l.lines.map((_,i)=>conversationRole(l,i)), 'M']
    }))));
    """
    data = subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=ROOT)
    return json.loads(data)

# Short questions with many one-syllable words ran together in the first take.
# Give them room at synthesis time instead of stretching decoded speech.
QUICK = {
    "table": [0, 4], "size": [0, 2], "return": [0, 2], "train": [0],
    "weekend": [0], "meeting": [0], "pushback": [2], "clarify": [0],
    "coffee": [0, 1, 4], "tate": [0], "thames": [0, 2, 4],
    "taipei": [2, 3, 4], "dihua": [0, 4], "xintiandi": [0, 2],
    "shengjian": [3], "creek": [2, 4], "singapore": [3, 4],
    "chope": [2], "kopi": [2], "joochiat": [2, 4],
}
RELAXED = {
    "thames": [1], "taipei": [0], "taipei101": [1], "xintiandi": [1],
    "shengjian": [1], "creek": [1], "singapore": [1], "chope": [0, 1], "kopi": [3],
}

def voice_role(name, role):
    if role == "M" and name.split("-")[0] == "ipanemalive":
        return "M2"  # The learner steps into Lucas’s role for this match.
    # The learner slot stays M for Claire, Evelyn and Vivian, all voiced by Aria.
    if role == "M" and name.split("-")[0] in {"kyoto", "nishikiegg", "plumrib", "kamoreturn", "cusco", "sanpedroweave", "valleytrain", "cloudridge", "beijing", "paperlight", "paperbird", "inkedition", "istanbul", "lokum", "mosaic", "lanterns", "venice", "cicchetti", "squero", "soundrights", "marrakech", "madder", "woollight", "rugorder"}:
        return "W"
    return role

def direction(text, speaker, locale, name, i):
    spoken = text.replace("’", "'").replace("“", "").replace("”", "")
    for word, reading in PRONUNCIATION.items():
        spoken = spoken.replace(word, reading)
    # Keep whole utterances intact so the voice can phrase questions and replies.
    question = spoken.endswith("?")
    if i in QUICK.get(name, []):
        rate = "-27%" if question else "-24%"
    elif i in RELAXED.get(name, []):
        rate = "-14%" if question else "-12%"
    else:
        rate = "-22%" if question else "-19%"
    pitch = "+1Hz" if question else "+0Hz"
    return spoken, VOICES[locale][voice_role(name, speaker)], rate, pitch

async def record(text, voice, rate, pitch):
    key = hashlib.sha256(json.dumps([text,voice,rate,pitch]).encode()).hexdigest()
    path = CACHE / (key + ".mp3")
    if path.exists() and path.stat().st_size > 1000:
        return path
    for attempt in range(4):
        try:
            job = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
            data = bytearray()
            async for chunk in job.stream():
                if chunk["type"] == "audio":
                    data.extend(chunk["data"])
            if len(data) < 1000:
                raise RuntimeError("empty audio")
            path.write_bytes(data)
            return path
        except Exception as err:
            print("Retry", voice, type(err).__name__, flush=True)
            if attempt == 3:
                raise
            await asyncio.sleep(3 * (attempt + 1))

async def main():
    CACHE.mkdir(exist_ok=True)
    DEST.mkdir(exist_ok=True, parents=True)
    tasks = plan()
    limit = asyncio.Semaphore(2)
    async def utterance(lesson, i, text):
        speaker = lesson["roles"][i]
        async with limit:
            return await record(*direction(text, speaker, lesson["locale"], lesson["id"], i))
    manifest = DEST / "manifest.json"
    previous = json.loads(manifest.read_text(encoding="utf-8")) if manifest.exists() else {}
    inventory = {}
    for lesson in tasks:
        entry = previous.get(lesson["id"])
        if entry and reusable(lesson, entry):
            inventory[lesson["id"]] = entry
            continue
        files = await asyncio.gather(*(utterance(lesson, i, t) for i,t in enumerate(lesson["lines"])))
        print(lesson["id"], lesson["locale"], [f.stat().st_size for f in files], flush=True)
        inventory[lesson["id"]] = assemble(lesson, files)
    (DEST / "manifest.json").write_text(json.dumps(inventory, indent=2) + "\n", encoding="utf-8")

# Edge outputs 24 kHz mono 48 kbps MP3, 144 bytes per 24 ms frame.
# Decode the pieces together, then verify their boundaries before editing.
def decode(files):
    data = b"".join(f.read_bytes() for f in files)
    pcm = subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-loglevel", "error",
                          "-f", "mp3", "-i", "pipe:0", "-f", "s16le", "-ar", "24000",
                          "-ac", "1", "pipe:1"], input=data, stdout=subprocess.PIPE, check=True).stdout
    if len(pcm) != len(data) * 8:
        raise ValueError("Unexpected Edge audio framing")
    offset = 0
    for f in files:
        count = f.stat().st_size * 8
        yield pcm[offset:offset+count]
        offset += count

def silence(ms):
    return bytes(ms * 48)

def phrase(pcm, gain_db):
    # Keep consonants and breaths. Shorten only long, near-silent sentence gaps.
    blocks = [pcm[i:i+480] for i in range(0, len(pcm), 480)]
    voiced = [i for i, block in enumerate(blocks)
              if max(map(abs, memoryview(block).cast("h"))) > 100]
    if len(voiced) < 24:
        raise ValueError("Missing speech")
    start = max(0, voiced[0]-9)
    parts = []
    for a,b in zip(voiced, voiced[1:]):
        if b-a > 72:
            parts.extend(blocks[start:a+31])
            start = b-30
    parts.extend(blocks[start:voiced[-1]+16])
    samples = array("h", b"".join(parts))
    gain = min(10 ** (gain_db / 20), 29000 / max(map(abs, samples)))
    return array("h", (round(value * gain) for value in samples)).tobytes()

def encode(pcm):
    enc = lameenc.Encoder()
    enc.set_bit_rate(48)
    enc.set_in_sample_rate(24000)
    enc.set_channels(1)
    enc.set_quality(2)
    return enc.encode(pcm) + enc.flush()

def clip_keys(lesson):
    return [*range(len(lesson["lines"]) - 1), "example", "all"]

def transcript_hash(lesson):
    script = json.dumps(lesson["lines"], ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(script.encode()).hexdigest()

def reusable(lesson, entry):
    # Reuse an existing take only when text, roles, voices and MP3 bytes match.
    if entry["transcript"] != transcript_hash(lesson):
        return False
    if entry["voices"] != [VOICES[lesson["locale"]][voice_role(lesson["id"], role)] for role in lesson["roles"]]:
        return False
    digest = hashlib.sha256()
    for key in clip_keys(lesson):
        file = DEST / f"{lesson['id']}-{key}.mp3"
        if not file.exists():
            return False
        digest.update(file.read_bytes())
    return digest.hexdigest() == entry["audio"]

def assemble(lesson, files):
    gains = GAIN_DB[lesson["locale"]]
    clips = [phrase(pcm, gains[voice_role(lesson['id'], role)]) for role, pcm in zip(lesson["roles"], decode(files))]
    name = lesson["id"]
    # The complete take uses one play gesture on mobile. Leave about 0.85s
    # between speakers including the preserved lead-in and tail of each clip.
    dialogue = silence(610).join(clips[:-1])
    digest = hashlib.sha256()
    for key,clip in zip(clip_keys(lesson), clips + [dialogue]):
        data = encode(clip)
        digest.update(data)
        (DEST / f"{name}-{key}.mp3").write_bytes(data)
    return {
        "voices": [VOICES[lesson["locale"]][voice_role(lesson["id"], role)] for role in lesson["roles"]],
        "transcript": transcript_hash(lesson),
        "audio": digest.hexdigest(),
    }

if __name__ == "__main__":
    asyncio.run(main())
