"""Record the scripted buyer calls in codex/js/buyer-call.js with Edge neural voices.

Same tools and clean-up as generate-conversation-audio.py. Only public lesson text is sent.
Replacing a published take? Change the folder name here and in buyerLine().
"""
import asyncio
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("conversation_audio", HERE / "generate-conversation-audio.py")
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
DEST = base.ROOT / "codex" / "audio" / "buyer-calls-v1"
LEARNER = "en-US-GuyNeural"

def plan():
    source = """
    import {BUYER_CALLS} from './codex/js/buyer-call.js';
    const out=[];
    for(const [id,c] of Object.entries(BUYER_CALLS)){
      const pace=c.pace??'-9%';
      out.push([id+'-open',c.opening[0],c.voice,pace]);
      c.rounds.forEach((round,r)=>round.forEach(([kind,,say,reply])=>{
        out.push([`${id}-${r}-${kind}`,reply,c.voice,pace]);
        if(kind==='hold')out.push([`${id}-${r}-say`,say,null,'-18%']);
      }));
    }
    console.log(JSON.stringify(out));
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=base.ROOT))

async def main():
    base.CACHE.mkdir(exist_ok=True)
    DEST.mkdir(parents=True, exist_ok=True)
    listing = DEST / "manifest.json"
    known = json.loads(listing.read_text(encoding="utf-8")) if listing.exists() else {}
    manifest = {}
    for name, text, voice, pace in plan():
        # Keep a published take when its words and voice are unchanged.
        entry, file = known.get(name), DEST / f"{name}.mp3"
        if entry and file.exists() and entry["voice"] == (voice or LEARNER) and entry["text"] == hashlib.sha256(text.encode()).hexdigest():
            manifest[name] = entry
            continue
        # A busy buyer talks faster than the lessons; the model answers keep the lesson pace.
        for patience in range(6):  # some voices fail at random; base.record already tries four times
            try:
                clip = await base.record(text.replace("’", "'"), voice or LEARNER, pace, "+0Hz")
                break
            except Exception:
                if patience == 5:
                    raise
        pcm = base.phrase(next(base.decode([clip])), 0)
        data = base.encode(pcm)
        (DEST / f"{name}.mp3").write_bytes(data)
        manifest[name] = {"voice": voice or LEARNER, "text": hashlib.sha256(text.encode()).hexdigest(),
                          "audio": hashlib.sha256(data).hexdigest()}
        listing.write_text(json.dumps({**known, **manifest}, indent=2) + "\n", encoding="utf-8")  # keep progress
        print(name, round(len(pcm) / 48000, 1), "s", len(data), flush=True)
    listing.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    asyncio.run(main())
