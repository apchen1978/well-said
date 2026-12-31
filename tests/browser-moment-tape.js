import assert from "node:assert/strict";
export default async function transcript(p,base,snap=async()=>{}){
  const uploads=[];
  p.on("request",r=>{if(!["GET","HEAD"].includes(r.method()))uploads.push(r.url())});
  await p.addInitScript(()=>{
    window.mics=[];
    window.savedClips=[];
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{
      if(blob.type.startsWith("audio/")&&blob.type!=="audio/wav")window.savedClips.push(blob);
      return create(blob);
    };
    navigator.mediaDevices.getUserMedia=async()=>{
      const context=new AudioContext(),node=context.createOscillator(),output=context.createMediaStreamDestination();
      await context.resume();
      node.frequency.value=320+window.mics.length*100;
      node.connect(output);node.start();window.mics.push(output.stream.getAudioTracks()[0]);
      return output.stream;
    };
  });
  const click=k=>p.click('[data-t="'+k+'"]');
  await p.goto(base+"/codex/#moment");
  await p.click("[data-rl='new:show']");
  await p.click(".rl-form button");
  await p.click("[data-rl=tape]");
  await click("prompt");await p.waitForSelector("[data-t=pause]");
  await click("pause");
  assert.equal(await p.evaluate(()=>window.mics.length),0);
  await snap("tape");
  const take=async()=>{
    await click("record");
    await p.waitForSelector("[data-clock]");
    await p.waitForTimeout(820);
    await click("finish");
    await p.waitForSelector("[data-t=mine]");
    assert.ok(await p.evaluate(()=>window.mics.every(t=>t.readyState==="ended")));
  };
  for(let i=0;i<5;i++){
    await take();
    await click("next");
  }
  await click("r1");await take();await click("album");
  await click("a1");await click("pause");await click("mix");
  await p.waitForSelector(".rl-tape a[download]");
  await snap("timeline");
  const wav=await p.evaluate(async()=>{
    const b=await (await fetch(document.querySelector(".rl-tape a[download]").href)).arrayBuffer();
    const header=new DataView(b);
    const sr=header.getUint32(24,true);
    const context=new AudioContext({sampleRate:sr});
    const samples=(await context.decodeAudioData(b.slice(0))).getChannelData(0);
    let index=0;const freq=[];
    for(const id of [1,3,4,6,7]){
      const res=await fetch("audio/moment-show-"+id+"-0.mp3");
      const ref=(await context.decodeAudioData(await res.arrayBuffer())).getChannelData(0);
      let delta=0,energy=0;
      for(let i=0;i<ref.length;i++){delta+=Math.abs(ref[i]-samples[index+i]);energy+=ref[i]**2}
      if(delta/ref.length>.002||energy<.05)throw Error("wrong partner audio "+id);
      index+=ref.length+Math.round(.22*sr);
      let crosses=0;
      for(let j=Math.floor(.15*sr);j<Math.floor(.65*sr);j++)
        if(samples[index+j]<=0&&samples[index+j+1]>0)crosses++;
      freq.push(crosses*2);
      const take=window.savedClips[[0,5,2,3,4][freq.length-1]];
      const mine=await context.decodeAudioData(await take.arrayBuffer());
      if(mine.duration<.65||mine.duration>3)throw Error("take "+id+" duration "+mine.duration+" sizes "+window.savedClips.map(x=>x.type+":"+x.size));
      index+=mine.length+(id===7?0:Math.round(.22*sr));
    }
    if(index!==samples.length)throw Error("timeline mismatch");
    await context.close();
    return [header.getUint32(0),header.getUint32(4,true)===b.byteLength-8,freq,samples.length/sr];
  });
  assert.equal(wav[0],0x52494646);assert.ok(wav[1]);
  assert.ok(wav[2].every((x,i)=>Math.abs(x-[320,820,520,620,720][i])<6),JSON.stringify(wav));
  assert.ok(wav[3]>7);
  const [download]=await Promise.all([p.waitForEvent("download"),p.click(".rl-tape a[download]")]);
  assert.equal(await download.failure(),null);
  p.once("dialog",d=>d.accept());await click("close");
  await p.waitForSelector(".rl-tape",{state:"detached"});
  assert.deepEqual(uploads,[]);
  return wav;
}
