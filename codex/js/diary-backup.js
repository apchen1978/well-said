// Standard ZIP (stored, UTF-8). Parts reference the original local WAVs.
// Read a single clip at a time to compute its ZIP checksum.
const encoder=new TextEncoder();
const table=Uint32Array.from({length:256},(_,i)=>{
  let c=i;
  for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;
  return c;
});
function crc(bytes){
  let c=0xffffffff;
  for(const x of bytes)c=table[(c^x)&255]^(c>>>8);
  return (c^0xffffffff)>>>0;
}
function record(size,fields){
  const v=new DataView(new ArrayBuffer(size));
  for(const [pos,n,len] of fields){
    if(len===2)v.setUint16(pos,n,true);
    else v.setUint32(pos,n,true);
  }
  return v.buffer;
}
export async function archive(cards,read){
  const files=[],directory=[],catalog=[];
  let offset=0,total=0;
  if(cards.length>=65534 || cards.reduce((sum,c)=>sum+c.bytes,0)>1e9)
    throw new RangeError("請分月份備份，每批最多 1 GB。");
  async function add(name,blob,time){
    const label=encoder.encode(name),sum=crc(new Uint8Array(await blob.arrayBuffer()));
    const date=new Date(time);
    const clock=(date.getHours()<<11)|(date.getMinutes()<<5)|(date.getSeconds()>>1);
    const day=((date.getFullYear()-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate();
    const spec=[[4,20,2],[6,2048,2],[10,clock,2],[12,day,2],[14,sum],[18,blob.size],[22,blob.size],[26,label.length,2]];
    files.push(record(30,[[0,0x04034b50],...spec]),label,blob);
    directory.push(record(46,[[0,0x02014b50],[4,20,2],...spec.map(([i,v,n])=>[i+2,v,n]),[42,offset]]),label);
    offset+=30+label.length+blob.size;
    total+=46+label.length;
  }
  for(const [i,c] of cards.entries()){
    const name=String(i+1).padStart(3,"0")+"-"+c.kind+"-"+c.id.slice(0,8)+".wav";
    const clip=await read(c.id);
    if(clip.size!==c.bytes)throw Error("Missing recording");
    await add(name,clip,c.time);
    catalog.push({file:name,recorded:new Date(c.time).toISOString(),category:c.kind,lesson:c.title,
      exercise:c.slot,prompt:c.prompt,reference:c.model,version:c.version,favorite:c.starred});
  }
  await add("index.json",new Blob([JSON.stringify(catalog,null,2)]),Date.now());
  const n=catalog.length+1;
  return new Blob([...files,...directory,record(22,[[0,0x06054b50],[8,n,2],[10,n,2],[12,total],[16,offset]])],{type:"application/zip"});
}
