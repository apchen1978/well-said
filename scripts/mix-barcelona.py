"""Mix public Barcelona takes with the four original ambience WAV files in argv[1].
Order: bookstalls, Gothic Quarter, park, seafront. Solo classroom recordings are unchanged.
"""
import asyncio
import runpy
import sys
from pathlib import Path
import subprocess
sys.dont_write_bytecode=True
v=runpy.run_path(str(Path(__file__).with_name("generate-conversation-audio.py")))
folder=Path(sys.argv[1])
out=v["DEST"]

def render(name,args):
    subprocess.run(["ffmpeg","-loglevel","error","-y",*args,"-ar","32000","-ac","2","-b:a","96k",out/(name+".mp3")],check=True)

def mix(name,source,voice,start,gain,lead=2.65):
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",voice]))
    length=duration+lead+2.0
    graph=(f"[0:a]aresample=48000,atrim=start={start}:duration={length},asetpts=PTS-STARTPTS,"
           f"highpass=f=85,volume={gain}dB,alimiter=limit=0.2:level=0:latency=1,"
           f"afade=t=in:d=0.15,afade=t=out:st={length-1.8}:d=1.8,"
           f"volume='1-0.76*clip((t-{lead-.9})/.85,0,1)':eval=frame[air];"
           f"[1:a]aresample=48000,adelay={int(lead*1000)}:all=1[voice];"
           "[air][voice]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.94:level=0:latency=1[m]")
    render(name,["-stream_loop","2","-i",folder/f"scene{source}.wav","-i",voice,"-filter_complex",graph,"-map","[m]","-t",str(length)])

async def main():
    v["CACHE"].mkdir(exist_ok=True,parents=True)
    for name,index,start,gain in [("barcelona",0,0,14),("gothiclane",1,0,26),("mosaicseat",2,0,30),("rosebooks",3,0,34)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),start,gain)
    # Rose and book epilogue: only the fictional characters' public written lines.
    async def line(role,text):
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-16%","+0Hz")
        return v["phrase"](next(v["decode"]([take])),0)
    first=await line("W","You spent all day looking for someone to buy your book.")
    second=await line("W","But you never asked me why I read it twice.")
    path=folder/"note.mp3"
    path.write_bytes(v["encode"](first+v["silence"](1150)+second))
    mix("barcelona-letter",3,path,4,31,1.15)
    for i,text in enumerate(["You’re right. What did you notice the second time?",
        "I’d love to hear why. Would you like to meet for coffee tomorrow?",
        "Thank you for giving my book a second look. I’ll remember that empty chair.",
        "The light turns the stone a different color every minute.",
        "The balconies look like they’re holding bouquets.",
        "Could you wrap just one rose for me?"]):
        (out/f"barcelona-page{i}.mp3").write_bytes(v["encode"](await line("M",text)))

asyncio.run(main())
