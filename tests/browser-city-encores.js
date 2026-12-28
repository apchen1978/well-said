// Playwright smoke test. Use a fresh context per width (320, 390, 1440).
// Keep the viewport tests offline from real progress. Decode every pair at 390.
export default async function checkEncores(p, baseURL, width) {
  await p.setViewportSize({width,height:width===390?844:900});
  await p.goto(baseURL+"/codex/conversation.html#city-london");
  await p.waitForSelector(".town-places");
  const result=await p.evaluate(async width=>{
   const {cities,cityHash,cityLessons}=await import('./js/conversations.js');
   const {encores,encoreRecording}=await import('./js/city-encores.js');
   const key='wellsaid.conversations.v1';
   const errors=[], audio=width===390?new AudioContext():null;
   const check=(ok,tag)=>{if(!ok)errors.push(location.hash+' '+tag)};
   const layout=tag=>check(document.documentElement.scrollWidth<=innerWidth+1,tag+' overflows by '+(document.documentElement.scrollWidth-innerWidth));
   const go=async h=>{if(location.hash===h)return;await new Promise(resolve=>{addEventListener('hashchange',resolve,{once:true});location.hash=h})};
   const q=s=>document.querySelector(s), click=s=>q(s).click();
   let played='', n=0;
   const original=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){played=this.src;return original.call(this)};
   for(const c of cities){
    await go(cityHash(c));layout('town');check(document.querySelectorAll('.town-places a').length===4,'count');
    for(const l of cityLessons(c)){
     await go('#'+l.id);layout('lesson');
     if(l.branches)click('[data-do=next]');
     for(const {id} of l.branches??[l]){
      if(l.branches){click('[data-reply="'+id+'"]');click('#reply .challenge summary')}
      const before=localStorage.getItem(key);
      for(let i=0;i<encores[id].length;i++){
       click('[data-path="'+i+'"]');layout('choice '+id);
       check(q('.encore-line details').open===false,'answer not hidden');
       click('.encore summary');check(q('.encore-line details').open,'not revealed');
       layout('open '+id);
       const file=encoreRecording(id,i);
       if(audio){
        played='';click('[data-play=pair]');check(played.endsWith(file),'wrong play '+played);
        const a=await audio.decodeAudioData(await (await fetch(file)).arrayBuffer());
        check(a.duration>1.5 && a.getChannelData(0).some(x=>Math.abs(x)>.02),'audio');
        click('[data-play=pair]');
       }
       check(before===localStorage.getItem(key),'changed progress');
       click('[data-path="'+i+'"]');
       check(!q('.encore-line') && q('[data-path="'+i+'"]').getAttribute("aria-expanded")==="false",'collapse');
       n++;
      }
      if(l.branches)click('[data-reply=""]');
     }
     click('[data-do=next]');layout('next');
    }
   }
   if(audio)await audio.close();
   return [n,errors.length,errors.slice(0,15)];
  },width);
  if(result[1])throw Error(JSON.stringify(result));
  return result[0];
}
