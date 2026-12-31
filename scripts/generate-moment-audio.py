"""Render only public fixed lines from moment-scenes.js with the shared conversation toolchain."""
import asyncio, json, subprocess, sys, runpy
from pathlib import Path
sys.dont_write_bytecode = True
v = runpy.run_path(str(Path(__file__).with_name("generate-conversation-audio.py")))
v["CACHE"].mkdir(exist_ok=True,parents=True)
rows = json.loads(subprocess.check_output(["node","--input-type=module","-e",
    "import {scenes} from './codex/js/moment-scenes.js';console.log(JSON.stringify(scenes))"],cwd=v["ROOT"]))
async def main():
    sem = asyncio.Semaphore(3)
    async def render(group,i,side,text):
        role = "M" if side else "W"
        async with sem:
            path = await v["record"](text,v["VOICES"]["en-US"][role],"-10%","+0Hz")
            target = v["ROOT"]/"codex"/"audio"/f"moment-{group}-{i}-{side}.mp3"
            target.write_bytes(path.read_bytes())
    await asyncio.gather(*(render(group,i,k,row[1+2*k]) for group,items in rows.items() for i,row in enumerate(items) for k in range(2)))
if __name__=="__main__":
    asyncio.run(main())
    sizes = {group: [(v["ROOT"]/"codex"/"audio"/f"moment-{group}-{i}-{side}.mp3").stat().st_size
                     for i in range(len(items)) for side in range(2)] for group,items in rows.items()}
    source = v["ROOT"]/"codex"/"js"/"moment-scenes.js"
    text = source.read_text(encoding="utf-8").split("export const clipSizes=")[0]
    source.write_text(text+"export const clipSizes="+json.dumps(sizes,separators=(",",":"))+";\n",encoding="utf-8")
