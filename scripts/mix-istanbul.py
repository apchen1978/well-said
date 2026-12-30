"""Mix a city's public scene takes with its Sound ambience masters.

Usage: python scripts/mix-istanbul.py <directory with the four ambient WAVs> [istanbul|nola]
Only the listening pass uses these mixes. Never read or write learner takes.
"""
import subprocess
import sys
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "codex/audio/conversations-v1"
# Rotate the ambient bed to open on an identifiable detail, e.g. a gull.
SCENES = {"istanbul": ("ferry", 6.8, 13), "lokum": ("bazaar", 0.4, 14),
          "mosaic": ("glass", 10.3, 27), "lanterns": ("hotel", 7.4, 20)}
NEW_ORLEANS = {"nola": ("streetcar", 1.1, 18), "beignets": ("sugar", 6.75, 7),
               "linocut": ("printing", 0.1, 12), "rainplan": ("awning", 3.05, 23)}

def mix(folder, scene, source, offset, gain):
    voice = DEST / (scene + "-all.mp3")
    duration = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
        "default=nw=1:nk=1", voice]))
    # A short opening, a 10 dB dip under dialogue, then a soft tail.
    total = duration + 3.6
    graph = (
        f"[0:a]aresample=48000,afade=t=in:d=0.12,afade=t=out:st=13.84:d=0.16,"
        f"aloop=loop=3:size=672000,atrim=start={offset}:duration={total},asetpts=N/SR/TB,highpass=f=60,"
        f"volume={gain}dB,alimiter=limit=0.19:level=0:latency=1,"
        "afade=t=in:d=0.28,volume='1-0.7*clip((t-1.4)/0.7,0,1)':eval=frame,"
        f"afade=t=out:st={total-1.35}:d=1.35[bed];"
        "[1:a]aresample=48000,adelay=2150:all=1,volume=0.93[dialogue];"
        "[bed][dialogue]amix=inputs=2:duration=first:normalize=0,"
        "alimiter=limit=0.95:level=0:latency=1[out]"
    )
    subprocess.run(["ffmpeg","-v","error","-y",
                    "-i",folder / (source+".wav"),"-i",voice,"-filter_complex",graph,
                    "-map","[out]","-t",str(total),"-ac","2","-ar","32000","-b:a","80k",
                    DEST / (scene+"-scene.mp3")],check=True)

if __name__ == "__main__":
    city = sys.argv[2] if len(sys.argv)>2 else "istanbul"
    for name, settings in {"istanbul": SCENES, "nola": NEW_ORLEANS}[city].items():
        mix(Path(sys.argv[1]), name, *settings)
