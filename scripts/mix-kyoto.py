"""Mix public Kyoto takes with the five 12-second cues in kyoto.wav in argv[1].
Order: lane, market, workshop, river, paper. Solo classroom recordings are unchanged.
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
    render(name,["-stream_loop","2" if name!="kyoto-last" else "0","-i",folder/f"scene{source}.wav","-i",voice,"-filter_complex",graph,"-map","[m]","-t",str(length)])

async def main():
    v["CACHE"].mkdir(exist_ok=True,parents=True)
    for index,name in enumerate(["kyoto","nishikiegg","plumrib","kamoreturn",None]):
        render_segment=folder/f"scene{index}.wav"
        subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",str(index*12+.3),"-i",folder/"kyoto.wav","-t","11.4","-af","afade=t=in:d=0.15,afade=t=out:st=11.1:d=0.3",render_segment],check=True)
        if name: mix(name+"-scene",index,out/(name+"-all.mp3"),0,[35,14,25,28][index],2.5)
    render("kyoto-air",["-i",folder/"scene4.wav","-af","highpass=f=80,volume=28dB,afade=t=in:d=0.2,afade=t=out:st=10:d=1.4"])
    lines=[["W","Did you paint those plum blossoms?"],["M2","My wife did. That was her side of the umbrella."],["W","How could you tell?"],["M2","I always tilted it her way."],["M2","And she’d say, “Your shoulder’s getting wet.”"],["M2","Then she’d pull me closer."],["M2","Some things are worth fixing, even when buying a new one would be easier."]]
    clips=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-20%","-4Hz" if role=="M2" else "-1Hz")
        print(round(1.6+sum(map(len,clips))/48000+1.4*len(clips),2),flush=True)
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    track=folder/"last.mp3"
    track.write_bytes(v["encode"](v["silence"](1400).join(clips)))
    mix("kyoto-last",4,track,0,23,1.6)

asyncio.run(main())
