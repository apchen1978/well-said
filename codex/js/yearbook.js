// A self-contained, script-free document. Only already-selected entries reach this renderer.
export const esc=text=>String(text??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function dataUrl(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
function source(url,mime){
  return typeof url==="string"&&url.startsWith("data:"+mime+";base64,")?esc(url):"";
}
export function edition({art,city,pages,letter}){
  const image=source(art,"image/webp");
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'">
  <title>Well Said · My English Yearbook</title><style>
  *{box-sizing:border-box}body{margin:auto;max-width:820px;background:#faf6ed;color:#17394b;padding:4vw;font:17px/1.7 system-ui;overflow-wrap:anywhere}
  header{background:#17394b;color:#fff9e9;border-radius:18px;overflow:hidden}header div,article{padding:clamp(16px,4vw,32px)}
  img{display:block;width:100%;max-height:340px;object-fit:cover}small{font:bold 13px/1.6 system-ui;letter-spacing:.1em;color:#996125}
  header small{color:#ffda9e}h1,h2{font:italic bold clamp(1.5rem,5vw,2.6rem)/1.18 Georgia,serif;margin:12px 0}h2{font-size:1.45rem}
  article{margin:20px 0;border-radius:14px;background:#fffcf5;border:1px solid #ddd3c0;break-inside:avoid}
  p{white-space:pre-wrap}audio{width:100%}footer{border-top:1px solid #bfb49b;padding:12px 0;font:italic 18px Georgia}
  @media print{audio{display:none}header{background:white;color:#17394b}header small{color:#704913}body{padding:0}article{break-inside:avoid}img{max-height:240px}}
  </style><header>${image?'<img alt="" src="'+image+'">':""}<div><small>WELL SAID　／　PRIVATE EDITION</small><h1>My English Yearbook</h1>封面 · ${esc(city)}</div></header>
  ${pages.map((p,i)=>`<article><small>${String(i+1).padStart(2,"0")}　/　${esc(p.label)}</small><h2>${esc(p.title)}</h2>${p.text?`<p>${esc(p.text)}</p>`:""}
  ${p.tracks?.map(t=>`<p>${esc(t.label)}</p>${source(t.src,"audio/wav")?`<audio controls preload="none" src="${source(t.src,"audio/wav")}"></audio>`:""}`).join("")||""}</article>`).join("")}
  ${letter?`<article><small>TO MY FUTURE SELF</small><p>${esc(letter)}</p></article>`:""}<footer>Well Said　·　My English Portfolio</footer></html>`;
}
