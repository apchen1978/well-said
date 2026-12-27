// One optional speaking interval per rehearsal. No scores or progress writes.
export function pitchClock(seconds, paint, clock=performance) {
  const limit=seconds*1000;
  let remaining=limit, end=null, task;
  function clear() {
    clearTimeout(task);
    end=null;
  }
  function render() {
    if(end!==null) {
      remaining=Math.max(0,end-clock.now());
      if(!remaining) clear();
      else task=setTimeout(render,remaining%1000 || 1000);
    }
    paint(Math.ceil(remaining/1000),end!==null);
  }
  function pause() {
    if(end===null)return;
    remaining=Math.max(0,end-clock.now());
    clear();
    render();
  }
  return {
    pause,
    toggle() {
      if(end!==null)return pause();
      if(!remaining)remaining=limit;
      end=clock.now()+remaining;
      render();
    },
    reset() { clear(); remaining=limit; render(); },
    dispose:clear,
  };
}

export function mountPitchClock(panel,seconds) {
  const toggle=panel.querySelector("[data-timer=toggle]");
  const timer=pitchClock(seconds,(left,running)=>{
    panel.querySelector('[role="timer"]').textContent="00:"+String(left).padStart(2,"0");
    panel.style.setProperty("--time-left",left/seconds);
    toggle.textContent=running?"暫停":!left?"再試一次":left===seconds?"開始計時":"繼續";
    panel.querySelector("[role=status]").textContent=left?"":"時間到，仍可選一句回應。";
  });
  toggle.addEventListener("click",timer.toggle);
  panel.querySelector("[data-timer=reset]").addEventListener("click",timer.reset);
  return timer;
}
