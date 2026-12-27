"""Generate just the six extra public lines for the fixed airport call."""
import asyncio
import importlib.util
import json
from pathlib import Path
import subprocess

spec = importlib.util.spec_from_file_location("voice", Path(__file__).with_name("generate-conversation-audio.py"))
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)

async def main():
    source = """
    import {driverPractice} from './codex/js/driver-practice.js';
    import {lessons} from './codex/js/conversations.js';
    const ride = lessons.find(l=>l.id==='ride');
    console.log(JSON.stringify(driverPractice(ride).lines.map(([text],i)=>[i,text]).slice(ride.lines.length)));
    """
    lines = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=voice.ROOT))
    voice.CACHE.mkdir(exist_ok=True, parents=True)
    for i, text in lines:
        role = "M" if i % 2 else "W"
        clip = await voice.record(*voice.direction(text, role, "en-US", "ride", i))
        pcm = voice.phrase(next(voice.decode([clip])), voice.GAIN_DB["en-US"][role])
        path = voice.DEST / f"ride-{i}.mp3"
        if path.exists():
            raise FileExistsError(path)
        path.write_bytes(voice.encode(pcm))
        print(path.name, len(pcm) / 48000)

if __name__ == "__main__":
    asyncio.run(main())
