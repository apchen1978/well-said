"""Mix public Bali takes with the four 12-second cues in bali.wav in argv[1].
Order: market, irrigation channel, boat, tide. Solo classroom recordings are unchanged.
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
    for index,name in enumerate(["bali","paddybridge","boatphoto","oldprint"]):
        render_segment=folder/f"scene{index}.wav"
        subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",str(index*12+.3),"-i",folder/"bali.wav","-t","11.4","-af","afade=t=in:d=0.15,afade=t=out:st=11.1:d=0.3",render_segment],check=True)
        mix(name+"-scene",index,out/(name+"-all.mp3"),0,[30,31,36,37][index],2.5)
    render("bali-air",["-i",folder/"scene3.wav","-af","highpass=f=80,volume=37dB,afade=t=in:d=0.4,afade=t=out:st=10:d=1.4"])
    lines=[("M","Excuse me, could you take a photo of us?"),("W","Of course. Would you like the sunset in the background?"),("M","Yes, please. And could you take one more?"),("W","Sure. One for each of you?"),("M","Exactly. I’ll send them tonight.")]
    clips=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-14%","+0Hz")
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    track=folder/"sunset.mp3"
    track.write_bytes(v["encode"](v["silence"](950).join(clips)))
    mix("bali-sunset",3,track,0,36,1.4)

asyncio.run(main())
