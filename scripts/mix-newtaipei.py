"""Mix public New Taipei City takes with the four original ambience WAV files in argv[1].
Order: station, garden, park, tea house. Solo classroom recordings are unchanged.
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
    for name,index,start,gain in [("newtaipei",0,0,19),("linwindow",1,4.2,33),("sanchong",2,5,23),("jiufentape",3,15.5,35)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),start,gain)
        render(name+"-air",["-ss",str(start),"-i",folder/f"scene{index}.wav","-af",f"highpass=f=85,volume={gain}dB,alimiter=limit=0.29:level=0,afade=t=in:d=0.16,afade=t=out:st=6.6:d=1.4","-t","8"])
    lines=[("M2","Is that thing off?"),("M","It’s off, Dad."),
           ("M2","You know, you always rode one stop past our house."),
           ("M","I know. That was the only time I had you all to myself."),
           ("M2","Next stop, home."),("M","This time, we get off together.")]
    clips=[]
    cues=[]
    for role,text in lines:
        take=await v["record"](text,v["VOICES"]["en-US"][role],"-15%","+0Hz")
        cues.append(round(1.9+len(v["silence"](1020).join(clips))/48000+(1.02 if clips else 0),2))
        clips.append(v["phrase"](next(v["decode"]([take])),0))
    print(cues)
    track=folder/"stop.mp3"
    track.write_bytes(v["encode"](v["silence"](1020).join(clips)))
    mix("newtaipei-home",3,track,15.3,31,1.9)
    for i,text in enumerate(["The lights are reflected in the glass.","The bridge is lit up in blue and violet.","From up here, the traffic looks like a river of light."]):
        take=await v["record"](text,v["VOICES"]["en-US"]["M"],"-19%","+0Hz")
        (out/f"newtaipei-night{i}.mp3").write_bytes(take.read_bytes())

asyncio.run(main())
