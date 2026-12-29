"""Build only the optional two-line city exchanges using the lesson voices."""
import asyncio
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess

spec = importlib.util.spec_from_file_location("voice", Path(__file__).with_name("generate-conversation-audio.py"))
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)

async def main():
    source = """
    import {encores} from './codex/js/city-encores.js';
    import {conversationLocale, cities, cityLessons} from './codex/js/conversations.js';
    const plan = {};
    for (const city of cities) for (const lesson of cityLessons(city)) {
      for (const {id} of lesson.branches || [lesson]) {
        encores[id]?.forEach(({lines}, i) => {
          plan[id+'-'+i] = [conversationLocale(lesson), lines.map(([text,,role])=>[text,role])];
        });
      }
    }
    console.log(JSON.stringify(plan));
    """
    plan = json.loads(subprocess.check_output(["node","--input-type=module","-e",source],cwd=voice.ROOT))
    voice.CACHE.mkdir(exist_ok=True, parents=True)
    folder = voice.DEST / "encores"
    folder.mkdir(exist_ok=True)
    manifest = folder / "manifest.json"
    entries = json.loads(manifest.read_text()) if manifest.exists() else {}
    # Exact midpoint of the 650 ms gap, for splitting a paired MP3 in City Mini Tape.
    cuts_file = voice.ROOT / "codex/js/city-cuts.js"
    cuts = json.loads(cuts_file.read_text().split(" = ", 1)[1].strip().rstrip(";")) if cuts_file.exists() else {}
    pool = asyncio.Semaphore(3)

    async def build(key, entry):
        async with pool:
            locale, lines = entry
            target = folder / (key + ".mp3")
            raw = json.dumps(entry, ensure_ascii=False, separators=(",", ":")).encode()
            digest = hashlib.sha256(raw).hexdigest()
            saved = entries.get(key, {})
            if key in cuts and target.exists() and saved.get("script") == digest and saved.get("audio") == hashlib.sha256(target.read_bytes()).hexdigest():
                return
            files = [await voice.record(*voice.direction(text, role, locale, key, i))
                     for i, (text, role) in enumerate(lines)]
            parts = [voice.phrase(pcm, voice.GAIN_DB[locale][voice.voice_role(key, role)])
                     for pcm, (_, role) in zip(voice.decode(files), lines)]
            data = voice.encode(voice.silence(650).join(parts))
            cuts[key] = len(parts[0]) // 48 + 325
            target.write_bytes(data)
            entries[key] = {"script": digest, "audio": hashlib.sha256(data).hexdigest()}
            manifest.write_text(json.dumps(entries, sort_keys=True, indent=2)+"\n")
            print(key, flush=True)
    results = await asyncio.gather(*(build(k,v) for k,v in plan.items()), return_exceptions=True)
    for result in results:
        if isinstance(result, Exception):
            raise result
    cuts_file.write_text("export const cuts = " + json.dumps({k: cuts[k] for k in plan}, sort_keys=True, indent=2) + ";\n")

if __name__ == "__main__":
    asyncio.run(main())
