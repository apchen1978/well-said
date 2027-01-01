"""Mix public Cusco takes with the four original ambience WAV files in argv[1].
Order: square, market, train, ridge. Solo classroom recordings are unchanged.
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
    for name,index,start,gain in [("cusco",0,0,24),("sanpedroweave",1,0,5),("valleytrain",2,.15,1),("cloudridge",3,0,8)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),start,gain,3.25)
    render("cusco-air",["-i",folder/"scene3.wav","-af","highpass=f=100,volume=7dB,afade=t=in:d=0.5,afade=t=out:st=13:d=2","-t","15"])
    lines=[("M2","How long have you been waiting to see this?"),("W","Thirty years."),
           ("W","I kept telling myself I’d come when I had more time."),
           ("M2","Well, you’re here now.")]
    clips=[]
    cues=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-19%","-1Hz")
        cues.append(round(2+len(v["silence"](1600).join(clips))/48000+(1.6 if clips else 0),2))
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    print(cues,flush=True)
    track=folder/"now.mp3"
    track.write_bytes(v["encode"](v["silence"](1600).join(clips)))
    mix("cusco-now",3,track,1,6,2)
    for i,text in enumerate(["The first light is hitting the rooftops.","How long does it take to weave a piece like this?","Could I have a seat facing the river?","What’s something you’ve always wanted to do?"]):
        role="M2" if i==3 else "W"
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-19%","+0Hz")
        (out/f"cusco-note{i}.mp3").write_bytes(v["encode"](next(v["decode"]([take]))))

asyncio.run(main())
