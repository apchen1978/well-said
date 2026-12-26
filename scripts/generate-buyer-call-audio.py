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
      out.push([id+'-open',c.opening[0],c.voice]);
      c.rounds.forEach((round,r)=>round.forEach(([kind,,say,reply])=>{
        out.push([`${id}-${r}-${kind}`,reply,c.voice]);
        if(kind==='hold')out.push([`${id}-${r}-say`,say,null]);
      }));
    }
    console.log(JSON.stringify(out));
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=base.ROOT))

async def main():
    base.CACHE.mkdir(exist_ok=True)
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for name, text, voice in plan():
        # A busy buyer talks faster than the lessons; the model answers keep the lesson pace.
        clip = await base.record(text.replace("’", "'"), voice or LEARNER, "-9%" if voice else "-18%", "+0Hz")
        pcm = base.phrase(next(base.decode([clip])), 0)
        data = base.encode(pcm)
        (DEST / f"{name}.mp3").write_bytes(data)
        manifest[name] = {"voice": voice or LEARNER, "text": hashlib.sha256(text.encode()).hexdigest(),
                          "audio": hashlib.sha256(data).hexdigest()}
        print(name, round(len(pcm) / 48000, 1), "s", len(data), flush=True)
    (DEST / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    asyncio.run(main())
