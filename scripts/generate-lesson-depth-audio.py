"""Record the English lines of codex/js/lesson-depth.js with the conversation voices.
Run python scripts/generate-lesson-depth-audio.py (same local tools as generate-conversation-audio.py).
A file name is made from its voice and text, so a changed line gets a new file.
Only public lesson text is sent to the voice service.
"""
import asyncio
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import sys

# The shared voice script has a committed .pyc; do not rewrite it.
sys.dont_write_bytecode = True
# A Windows console cannot print every character in the lessons (café).
sys.stdout.reconfigure(encoding="utf-8")

spec = importlib.util.spec_from_file_location("voice", Path(__file__).with_name("generate-conversation-audio.py"))
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)

FOLDER = voice.ROOT / "codex" / "audio" / "depth-v1"
# Lesson id to short file prefix and accent. The speaker is the learner (M) unless named.
LESSONS = {
    "coffee": ("coffee", "en-GB"), "biz.intermediate.quote": ("quote", "en-US"),
    "vocab.beginner.1.1": ("family", "en-US"), "vocab.intermediate.3.2": ("approval", "en-US"),
    "phrase.beginner.1.1": ("greet", "en-US"), "phrase.intermediate.1.2": ("follow", "en-US"),
    "grammar.beginner.1.1": ("be", "en-US"), "grammar.intermediate.1.1": ("future", "en-US"),
    "reading.g-not-p7-12": ("workshop", "en-US"), "reading.g-biz-d07": ("fabric", "en-US"),
    "vocab.intermediate.4.3": ("shop", "en-US"), "phrase.beginner.2.1": ("host", "en-US"),
    "grammar.intermediate.1.2": ("perfect", "en-US"), "grammar.intermediate.2.1": ("modals", "en-US"),
    "reading.g-trade-r07": ("sample", "en-US"),
}

async def main():
    plan = json.loads(subprocess.check_output(["node", "scripts/lesson-depth-lines.mjs"], cwd=voice.ROOT))
    voice.CACHE.mkdir(exist_ok=True, parents=True)
    FOLDER.mkdir(exist_ok=True, parents=True)
    clips = {}
    for lesson, lines in plan:
        prefix, locale = LESSONS[lesson]
        for role, text in lines:
            if text in clips:
                continue
            spoken, name, rate, pitch = voice.direction(text, role, locale, prefix, -1)
            key = hashlib.sha256(json.dumps([spoken, name, rate, pitch]).encode()).hexdigest()[:10]
            target = FOLDER / f"{prefix}-{key}.mp3"
            clips[text] = f"audio/depth-v1/{target.name}"
            if target.exists():
                continue
            take = await voice.record(spoken, name, rate, pitch)
            pcm = next(voice.decode([take]))
            target.write_bytes(voice.encode(voice.phrase(pcm, voice.GAIN_DB[locale][role])))
            print(target.name, name, text, flush=True)
    for old in FOLDER.glob("*.mp3"):
        if f"audio/depth-v1/{old.name}" not in clips.values():
            old.unlink()
    out = voice.ROOT / "codex" / "js" / "lesson-depth-audio.js"
    out.write_text("// Made by scripts/generate-lesson-depth-audio.py. Do not edit by hand.\nexport const CLIPS = "
                   + json.dumps(clips, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")

if __name__ == "__main__":
    asyncio.run(main())
