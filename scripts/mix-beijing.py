"""Mix the four Beijing Sound ambience masters with the site's public lesson takes.
Run python scripts/mix-beijing.py <folder> with scene0.wav ... scene3.wav.
No learner recording is accessed. The clean solo tracks stay unchanged.
"""
import asyncio
import runpy
import sys
from pathlib import Path
import subprocess
sys.dont_write_bytecode=True
v=runpy.run_path(str(Path(__file__).with_name("generate-conversation-audio.py")))
folder=Path(sys.argv[1])
output=v["DEST"]

def mix(n,name,voice,offset,gain,lead=2.5):
    length=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",voice]))
    total=length+lead+1.7
    graph=(f"[0:a]aresample=48000,atrim=start={offset}:duration={total},asetpts=PTS-STARTPTS,"
           f"highpass=f=85,volume={gain}dB,alimiter=limit=0.21:level=0:latency=1,"
           f"afade=t=in:d=0.18,afade=t=out:st={total-1.5}:d=1.5,"
           f"volume='1-0.78*clip((t-{lead-0.8})/0.8,0,1)':eval=frame[air];"
           f"[1:a]aresample=48000,adelay={int(lead*1000)}:all=1[voice];"
           "[air][voice]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95:level=0:latency=1[out]")
    subprocess.run(["ffmpeg","-v","error","-y","-stream_loop","2","-i",folder/f"scene{n}.wav","-i",voice,
                    "-filter_complex",graph,"-map","[out]","-t",str(total),"-ar","32000","-ac","2","-b:a","80k",
                    output/(name+".mp3")],check=True)

async def call():
    wall=await v["record"]("I can follow the wall along the ridge until it disappears into the mist.","en-US-AriaNeural","-17%","+0Hz")
    (output/"beijing-ridge.mp3").write_bytes(wall.read_bytes())
    lines=[("Mom? Why did you always ask for two pieces of paper?","Aria"),
           ("One was for the mountains. The other was for your birds.","Michelle"),
           ("I thought you were drawing the Great Wall.","Aria"),
           ("I was. But every time I drew a mountain, I left a little room for you.","Michelle")]
    takes=[]
    for text,who in lines:
        path=await v["record"](text,"en-US-"+who+"Neural","-18%","-1Hz")
        takes.append(v["phrase"](next(v["decode"]([path])),0))
    track=folder/"phone.mp3"
    track.write_bytes(v["encode"](v["silence"](930).join(takes)))
    mix(3,"beijing-phone",track,5,22,1.5)
    # Let the bicycle at the gate answer the phone after the last syllable.
    target=output/"beijing-phone.mp3"
    original=folder/"before-bell.mp3"
    original.write_bytes(target.read_bytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i",original,"-i",folder/"scene0.wav",
        "-filter_complex","[1:a]atrim=start=0.35:duration=2.20,asetpts=PTS-STARTPTS,highpass=f=200,"
        "volume=22dB,alimiter=limit=0.16:level=0:latency=1,afade=t=in:d=0.44,"
        "afade=t=out:st=1.22:d=0.98,adelay=20900:all=1[bell];"
        "[0:a][bell]amix=inputs=2:normalize=0[m]","-map","[m]","-ar","32000","-b:a","96k",target],check=True)

for i,(name,start,boost) in enumerate([("beijing",0,32),("paperlight",0.45,29),("paperbird",2,40),("inkedition",0,25)]):
    mix(i,name+"-scene",output/(name+"-all.mp3"),start,boost)
asyncio.run(call())
