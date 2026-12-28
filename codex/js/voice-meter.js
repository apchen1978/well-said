// The analyser observes an already granted recording stream. Never monitor
// the speaker or connect microphone input to the audio output.
export function liveMeter(stream, canvas) {
  let context,frame;
  try {
    context=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
    const source=context.createMediaStreamSource(stream);
    const analyser=context.createAnalyser();
    analyser.fftSize=1024;
    source.connect(analyser);
    const data=new Float32Array(analyser.fftSize);
    const pen=canvas.getContext("2d");
    const levels=new Float32Array(64);
    function draw(){
      analyser.getFloatTimeDomainData(data);
      const power=data.reduce((sum,n)=>sum+n*n,0)/data.length;
      levels.copyWithin(0,1);
      levels[63]=Math.min(1,Math.sqrt(power)*6);
      pen.clearRect(0,0,512,64);
      pen.fillStyle="#f5c989";
      levels.forEach((level,i)=>{
        const h=Math.max(2,level*62);
        pen.fillRect(i*8,32-h/2,5,h);
      });
      frame=requestAnimationFrame(draw);
    }
    draw();
  } catch { canvas.hidden=true; }
  return ()=>{cancelAnimationFrame(frame);context?.close().catch(()=>{});};
}
