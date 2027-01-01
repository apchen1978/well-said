"""Mix the Rio takes. Supply rio.wav (five 12 s soundscapes) and crowd.wav in argv[1]."""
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
    render(name,["-stream_loop","3","-i",folder/f"scene{source}.wav","-i",voice,"-filter_complex",graph,"-map","[m]","-t",str(length)])

async def main():
    v["CACHE"].mkdir(exist_ok=True,parents=True)
    for i in range(5):
        subprocess.run(["ffmpeg","-loglevel","error","-y","-ss",str(i*12+.05),"-i",folder/"rio.wav","-t","11.85","-af","afade=t=in:d=0.06,afade=t=out:st=11.45:d=0.4",folder/f"scene{i}.wav"],check=True)
    # Cut before nearby speech. Use the same kick foley for the two touches.
    graph=("[0:a]asplit=3[run][kick][steps];[run]atrim=end=4,asetpts=PTS-STARTPTS,volume=10dB,afade=t=out:st=3.8:d=0.2[a];"
           "[steps]atrim=start=0.3:end=3.4,asetpts=PTS-STARTPTS,volume=8dB,adelay=4200:all=1[b];"
           "[kick]atrim=start=3.42:end=3.95,asetpts=PTS-STARTPTS,volume=-1dB,adelay=8230:all=1[c];"
           "[1:a]atrim=start=1.4:duration=12,asetpts=PTS-STARTPTS,volume=-6dB[d];"
           "[a][b][c][d]amix=inputs=4:normalize=0,alimiter=limit=0.89:level=0:latency=1,afade=t=in:d=0.12,afade=t=out:st=10.8:d=1.2[m]")
    render("rio-air",["-i",folder/"scene2.wav","-i",folder/"crowd.wav","-filter_complex",graph,"-map","[m]"])
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",out/"rio-air.mp3",folder/"scene5.wav"],check=True)
    # In the dialogue the shot comes after the introductory exchange.
    # Keep the first eight seconds free of goals, then play the move once.
    match="[0:a]atrim=0:7.9,afade=t=out:st=7.4:d=0.5,volume=-8dB[h];[1:a]adelay=7900:all=1[k];[h][k]amix=inputs=2:normalize=0[m]"
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",folder/"crowd.wav","-i",folder/"scene5.wav","-filter_complex",match,"-map","[m]",folder/"scene6.wav"],check=True)
    for name,index,gain in [("rio",0,27),("bondinho",1,14),("ipanemalive",6,1),("sugarloaf",3,31)]:
        mix(name+"-scene",index,out/(name+"-all.mp3"),0,gain,2.25)
    scripts={"common":[["W","Do you know what I liked most about your commentary?"],["M2","The goal?"],["W","No. It was the moment you forgot to be sad."],["M2","For a minute, I was back on the field."]],"mic":[["W","We’ve got ten seconds before we go live. How are you feeling?"],["M2","Nervous. Just like my first game."],["W","Good. You take the first play."],["M2","The ball’s on the left. And there’s room to run."]],"coach":[["M2","One of the kids asked me what to do if he missed."],["W","What did you tell him?"],["M2","I said, “I’ll still be here when you turn around.”"],["M2","I wish someone had said that to me."]],"sand":[["M2","Are you going to use any of this in the show?"],["W","No. I put the recorder away up there on the hill."],["M2","Then can we stay until the lights come on?"],["W","We’ve got time."]],"demo":[["M2","He’s running down the left wing!"],["M2","He passes the ball to his teammate."],["M2","He shoots… and it’s a goal!"]]}
    for key,lines in scripts.items():
        clips=[]
        for i,(role,text) in enumerate(lines):
            cache=await v["record"](text,v["VOICES"]["en-US"][role],"+2%" if key=="demo" else "-15%","+3Hz" if key=="demo" else "-2Hz")
            clips.append(v["phrase"](next(v["decode"]([cache])),0))
        track=folder/f"{key}.mp3"
        if key=="demo":
            starts=[0.55,3.85,7.0]
            pcm=b""
            for start,clip in zip(starts,clips):
                at=int(start*48000)
                if len(pcm)>at:raise ValueError("Commentary overlaps")
                pcm+=bytes(at-len(pcm))+clip
            track.write_bytes(v["encode"](pcm))
            render("rio-demo",["-i",out/"rio-air.mp3","-i",track,"-filter_complex","[0:a]volume=-10dB[bg];[bg][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.96:level=0:latency=1[m]","-map","[m]"])
        else:
            gap=1450 if key=="common" else 950
            print(key,[round(1.35+sum(map(len,clips[:i]))/48000+i*gap/1000,2) for i in range(len(clips))],flush=True)
            track.write_bytes(v["encode"](v["silence"](gap).join(clips)))
            index,gain={"common":(3,29),"mic":(3,23),"coach":(4,17),"sand":(0,24)}[key]
            mix("rio-"+key,index,track,0,gain,1.35)
asyncio.run(main())
