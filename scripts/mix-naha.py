"""Mix public Naha takes with the four original ambience WAV files in argv[1].
Order: market, ceramics, shore, kitchen. Solo classroom recordings are unchanged.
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
    for name,index,start,gain in [("naha",0,0,12),("tsuboya",1,0,17),("naminoue",2,0,15),("ninthbowl",1,2,16)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),start,gain)
    render("naha-sea",["-i",folder/"scene2.wav","-af","highpass=f=65,volume=14dB,alimiter=limit=0.34:level=0,afade=t=in:d=0.4,afade=t=out:st=13:d=2","-t","15"])
    glazes=["The blue reminds me of the fish we saw this morning.",
            "I like the way the green runs into the blue.",
            "The brown around the rim makes it feel warmer."]
    for i,text in enumerate(glazes):
        track=await v["record"](text,v["VOICES"]["en-US"]["M"],"-18%","+0Hz")
        (out/f"naha-glaze{i}.mp3").write_bytes(track.read_bytes())
    lines=[("W","Sit down. Your noodles are getting cold."),("M","Wait. Is that the bowl from the shop?"),
           ("W","You always count the people at the counter. You never count yourself."),
           ("M","I thought you were flying back tonight."),("W","Tomorrow. Tonight, we eat together.")]
    clips=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-14%","+0Hz")
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    track=folder/"supper.mp3"
    track.write_bytes(v["encode"](v["silence"](920).join(clips)))
    mix("naha-supper",3,track,0,15,1.9)

asyncio.run(main())
