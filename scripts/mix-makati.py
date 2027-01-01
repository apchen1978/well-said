"""Mix public Makati takes with the four original ambience WAV files in argv[1].
Order: avenue, cafe, meeting room, restaurant. Solo classroom recordings are unchanged.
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
           f"highpass=f=85,lowpass=f=3400,volume={gain}dB,alimiter=limit=0.2:level=0:latency=1,"
           f"afade=t=in:d=0.15,afade=t=out:st={length-1.8}:d=1.8,"
           f"volume='1-0.76*clip((t-{lead-.9})/.85,0,1)':eval=frame[air];"
           f"[1:a]aresample=48000,adelay={int(lead*1000)}:all=1[voice];"
           "[air][voice]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.94:level=0:latency=1[m]")
    render(name,["-stream_loop","2","-i",folder/f"scene{source}.wav","-i",voice,"-filter_complex",graph,"-map","[m]","-t",str(length)])

async def main():
    v["CACHE"].mkdir(exist_ok=True,parents=True)
    for name,index,start,gain in [("makati",0,0,9),("greenbelt",1,2.9,9),("makatimeeting",2,5,32),("poblacion",3,18,23)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),start,gain)
    lines=[("W","Do you know what I remember most about that day?"),
           ("M","What was it?"),
           ("W","They brought their lunches. They thought they’d be working all day."),
           ("M","I’m glad you told me. I’ll flag any risks as soon as I know about them."),
           ("W","I can plan around bad news. I can’t plan around silence.")]
    clips=[]
    cues=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-15%","+0Hz")
        cues.append(round(1.8+len(v["silence"](980).join(clips))/48000+(0.98 if clips else 0),2))
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    print(cues,flush=True)
    track=folder/"taxi.mp3"
    track.write_bytes(v["encode"](v["silence"](980).join(clips)))
    mix("makati-taxi",0,track,11,3,1.8)
    for i,text in enumerate(["Does this jeepney go along the avenue?","What should I tell the team if the shipment is at risk?","Could we have the calamansi on the side?"]):
        take=await v["record"](text,v["VOICES"]["en-US"]["M"],"-18%","+0Hz")
        (out/f"makati-note{i}.mp3").write_bytes(v["encode"](next(v["decode"]([take]))))

asyncio.run(main())
