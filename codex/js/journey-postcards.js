import {travelMonths} from "./journey-months.js";
import {monthLabel,monthOf} from "./reunion.js";
import {cityName} from "./city-guide.js";
import {cityStamp} from "./city-stamps.js";
import {cityHash} from "./conversations.js";
import {speakingSkills} from "./short-tasks.js";

// Editorial captions for the illustrations, not attributed to learners.
export const captions={
  coffee:["There’s time for one more coffee.","還有時間，再喝一杯咖啡。"],
  taipei:["A morning folded into a warm egg crepe.","把整個早晨，摺進一份熱蛋餅。"],
  shanghai:["Two skylines, one long conversation.","隔著一條江，聊到兩岸都亮了燈。"],
  singapore:["Let’s walk until the water turns gold.","我們走到水面變成金色，好嗎？"],
  seoul:["Under one umbrella, the city slows down.","同一把傘下，城市慢了下來。"],
  sf:["At the top of the hill, a little more sky.","再爬一個坡，天空就多了一點。"],
  dubai:["Across the creek, the colors change.","渡過河，眼前又換了一片色彩。"],
  tokyo:["There you are, under the blossoms.","原來你在這裡，在花開的地方。"],
  hk:["One more crossing before we go home.","回家以前，再搭一趟渡輪。"],
  frankfurt:["A bicycle, a river, a little time to talk.","牽著單車，沿河聊上一段。"],
  milan:["Good ideas often start over an espresso.","好點子，常從一杯濃縮咖啡開始。"],
  shenzhen:["Look up. The lights are moving.","抬頭看，夜空的光在移動。"],
  sydney:["The best seat is out on the water.","最好的位子，在海面上。"],
  saopaulo:["Meet me under the red beams.","我們在紅色橫梁下見。"],
  capetown:["The mountain wears a tablecloth of clouds.","山頂鋪了一塊白雲做的桌布。"],
  paris:["Shall we catch the exhibition together?","要不要一起去看那場展覽？"],
  nyc:["A new morning between the cables.","晨光從大橋的鋼纜間穿過。"],
  rovaniemi:["Save a little northern light for me.","替我留一點北方的光。"],
  kl:["One more bite before the city wakes.","趁城市還沒醒，再吃一口。"],
  baires:["An old photograph starts a new story.","一張老照片，開啟一段新故事。"],
  lisbon:["The tram knows the way home.","電車記得回家的路。"],
  istanbul:["Two shores, one ferry, a thousand sounds.","兩岸，一艘渡輪，千百種聲音。"],
  nola:["Wait for the rain. Watch the street.","等一場雨，看一條街醒來。"],
  cdmx:["A whole city in a single flower.","一朵花裡，藏著一整座城。"],
  venice:["Listen before the city wakes.","趁城市還沒醒，聽一聽。"],
  marrakech:["Some colors belong to people.","有些顏色，屬於某個人。"],
  prague:["Well, we’re here now.","那麼，現在我們都在這裡了。"],
  rio:["For a minute, I was back on the field.","有那麼一分鐘，我又回到了球場上。"],
  kyoto:["Some things are worth fixing, even when buying a new one would be easier.","有些東西值得修好，即使買一個新的更容易。"],
  bali:["I’ll send them tonight.","今晚我就把照片傳出去。"],
  cusco:["Well, you’re here now.","嗯，妳現在到了。"],
  makati:["I can plan around bad news. I can’t plan around silence.","壞消息，我還能想辦法安排。沒有消息，我就什麼都安排不了。"],
  barcelona:["What did you notice the second time?","你第二次讀時，注意到了什麼？"],
  newtaipei:["This time, we get off together.","這一次，我們一起下車。"],
  naha:["Tonight, we eat together.","今晚，我們一起吃。"],
  beijing:["I left a little room for you.","我給你留了一點地方。"],
  vancouver:["No rush. Let’s get it right.","不急。我們先把事情做好。"]
};

function image(src){
  const img=new Image();
  img.src=src;
  return img.decode().then(()=>img);
}
function type(ctx,text,x,y,width,size,face,color){
  ctx.fillStyle=color;
  ctx.font=face.replace("@",size);
  const shrink=Math.min(1,width/ctx.measureText(text).width);
  if(shrink<1)ctx.font=face.replace("@",Math.floor(size*shrink));
  ctx.fillText(text,x,y);
}
const ink="#14374b",brown="#874025",gold="#bd9150",paper="#fff6e2";
const serif="italic bold @px Georgia,serif",ui='600 @px system-ui,"Microsoft JhengHei",sans-serif';

const questions=[
  ["What would you like to try this year?","今年，想試一件什麼新鮮事？"],
  ["Who would you like to talk to again?","還想和誰好好聊一次？"],
  ["Where would you take a new friend?","想帶新朋友去哪裡走走？"],
  ["What caught your eye this month?","這個月，什麼讓你停下腳步？"],
  ["Which taste reminds you of home?","哪一種味道，讓你想起家？"],
  ["What would you ask a local?","如果遇見在地人，你想問什麼？"],
  ["What sound would you take home?","這趟旅行，想帶哪一種聲音回家？"],
  ["Who gave you the courage to speak?","是誰讓你有了開口的勇氣？"],
  ["Which words came more easily?","哪些話，你現在說得更自在了？"],
  ["What surprised you along the way?","一路上，什麼讓你感到意外？"],
  ["Who would you like to thank?","有什麼感謝，想親口說出來？"],
  ["What would you say differently now?","如果再說一次，今天的你會怎麼說？"]
];

function drawLetter(ctx,page,city,seal){
  ctx.textAlign="left";
  const route=[page.cities.get(city.lesson),...[...page.cities.values()].filter(v=>v.city!==city)].slice(0,3);
  ctx.fillStyle=paper;ctx.fillRect(0,0,1440,1800);
  ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(35,35,1370,1730);
  type(ctx,"Dear future me,",100,225,905,104,serif,ink);
  type(ctx,monthLabel(page.key)+"　·　寫給下個月的自己",110,325,890,43,ui,brown);
  if(seal){
    ctx.save();ctx.translate(1190,235);ctx.rotate(.13);ctx.drawImage(seal,-158,-158,316,316);ctx.restore();
  }
  type(ctx,"這個月，我的英文走過了 "+page.cities.size+" 座城市。",110,495,1190,54,ui,ink);
  for(const [i,place] of route.entries()){
    const y=630+i*240;
    const lesson=[...place.lessons].at(-1);
    type(ctx,"0"+(i+1)+"    /    "+cityName(place.city),112,y,1200,59,serif,brown);
    const detail=lesson?place.city.name+"　·　"+speakingSkills[lesson.id]:
      "在"+place.city.name+"，我留下一段自己的聲音。";
    type(ctx,detail,112,y+95,1205,50,'500 @px "Microsoft JhengHei",sans-serif',ink);
    ctx.beginPath();ctx.moveTo(110,y+141);ctx.lineTo(1330,y+141);ctx.stroke();
  }
  type(ctx,"A question for next month",110,1380,1150,47,serif,brown);
  const [en,zh]=questions[Number(page.key.slice(5))-1];
  type(ctx,en,110,1490,1220,69,serif,ink);
  type(ctx,zh,110,1586,1190,46,ui,ink);
  type(ctx,"Well Said",1080,1705,245,52,serif,brown);
}

// Paint exactly the same front the learner will download. No private fields.
export async function renderPrint(page,city,back=false){
  const canvas=document.createElement("canvas");
  canvas.width=1440;canvas.height=1800;
  const ctx=canvas.getContext("2d");
  const [en,zh]=captions[city.lesson];
  const month=new Date(page.key+"-01T12:00:00").toLocaleDateString("en-US",{month:"long",year:"numeric"});
  const name=cityName(city);
  const stamp="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(cityStamp(city).replaceAll("currentColor",brown).replace("<svg ",'<svg width="380" height="380" '));
  const [art,seal]=await Promise.all([
    image("images/"+city.art+".webp").catch(()=>image("images/"+city.art+"-480.webp")).catch(()=>null),
    image(stamp).catch(()=>null)
  ]);
  ctx.fillStyle=paper;ctx.fillRect(0,0,1440,1800);
  ctx.lineWidth=2;ctx.strokeStyle=gold;ctx.strokeRect(28,28,1384,1744);
  for(let x=56;x<1380;x+=44){
    ctx.fillStyle=x%88===56?ink:"#ad5435";
    ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x+27,55);ctx.lineTo(x+19,72);ctx.lineTo(x-8,72);ctx.fill();
  }
  type(ctx,"Well Said",77,164,510,74,serif,ink);
  ctx.textAlign="right";
  type(ctx,month.toUpperCase(),1360,154,690,44,ui,brown);
  ctx.textAlign="left";
  const w=1290,h=870;
  ctx.save();ctx.beginPath();ctx.rect(75,214,w,h);ctx.clip();
  if(art){
    const scale=Math.max(w/art.width,h/art.height);
    ctx.drawImage(art,75+(w-art.width*scale)/2,214+(h-art.height*scale)*.33,art.width*scale,art.height*scale);
  } else {
    ctx.fillStyle=ink;ctx.fillRect(75,214,w,h);
    ctx.textAlign="center";
    type(ctx,name,720,641,1100,155,serif,paper);
    type(ctx,city.name,720,760,1100,70,ui,"#ffda99");
  }
  ctx.restore();
  ctx.save();ctx.translate(1184,1068);ctx.rotate(-.14);
  ctx.fillStyle=paper;ctx.beginPath();ctx.arc(0,0,188,0,2*Math.PI);ctx.fill();
  if(seal)ctx.drawImage(seal,-180,-180,360,360);
  else {ctx.textAlign="center";type(ctx,city.name,0,15,320,58,ui,brown)}
  ctx.restore();
  type(ctx,name,85,1252,875,150,serif,ink);
  type(ctx,city.name+"　 /　 CITY LETTERS",90,1345,1200,43,ui,brown);
  ctx.strokeStyle="#d7bd91";ctx.beginPath();ctx.moveTo(86,1402);ctx.lineTo(1354,1402);ctx.stroke();
  type(ctx,en,86,1510,1260,64,serif,ink);
  type(ctx,zh,89,1608,1260,49,'500 @px "Microsoft JhengHei",sans-serif',ink);
  type(ctx,"MY ENGLISH JOURNEY",90,1721,561,37,ui,brown);
  ctx.textAlign="right";
  type(ctx,page.cities.size+" 座城市　·　"+page.lessons.size+" 堂會話練習",1350,1720,665,40,ui,brown);
  canvas.setAttribute("role","img");
  canvas.setAttribute("aria-label",monthLabel(page.key)+"，"+city.name+"。"+en+" "+zh);
  if(back){drawLetter(ctx,page,city,seal);canvas.setAttribute("aria-label",monthLabel(page.key)+"，寫給下個月的自己，"+page.cities.size+" 座城市")}
  return canvas;
}

export function mountPostcards(host,model,cards){
  const pages=travelMonths(model,cards);
  const requested=new URLSearchParams(location.search).get("postcard");
  const requestedCity=new URLSearchParams(location.search).get("city");
  const target=pages.find(p=>p.key===requested);
  let page=target||pages[0],generation=0;
  const title='<small class="j-kicker">POSTCARDS　 /　 LETTERS TO MYSELF</small><h2 tabindex="-1">每月旅行明信片</h2>';
  if(!page){
    host.innerHTML=title+'<p>完成一堂城市會話，或收藏一句城市錄音，就能收到第一張明信片。</p><a class="mail-go" href="conversation.html'+cityHash(model.stop.city)+'">從'+model.stop.city.name+'出發 →</a>';
    return;
  }
  host.innerHTML=title+`<div class="mail-select">
    <label>旅行月份<select data-month>${pages.map(p=>`<option value="${p.key}" ${page===p?"selected":""}>${monthLabel(p.key)}</option>`).join("")}</select></label>
    <label>封面城市<select data-cover></select></label>
  </div><div class="mail-grid"><div class="mail-print"><div class="mail-front"></div><button data-flip aria-pressed="false">翻面　·　讀給自己的信 ↻</button></div><div class="mail-copy"></div></div>
  <details><summary>這些數字從哪裡來？</summary>
    <p>依這個瀏覽器中有日期的城市會話與收藏整理。每月同一課只算一次，含複習。單獨收藏錄音能留下城市足跡，不等於完成課程。</p>
    <p>舊課程只沿用仍可查到的練習日期。刪除收藏後，僅靠該錄音留下的足跡也會消失。下載的圖片由你自行保管。</p></details>`;
  const q=s=>host.querySelector(s),cover=q("[data-cover]");
  let back=false;
  async function show(){
    const run=++generation;
    const entry=page.cities.get(cover.value);
    const c=entry.city;
    const scenes=[...entry.lessons];
    const count=page.lessons.size;
    const date=monthLabel(page.key);
    const route=[...page.cities.values()].map(item=>item.city.name);
    const voices=entry.voices;
    q(".mail-front").innerHTML='<p>正在沖印明信片…</p>';
    q(".mail-copy").innerHTML=`<small class="j-kicker">${date}　/　${page.cities.size} 城</small>
      <h3>來自${c.name}的一封信</h3>
      <p>${count?"這個月，練過 "+count+" 堂不同的城市會話。":"這個月，從收藏的聲音開始旅行。"}${page.voices?" 留下了 "+page.voices+" 段城市錄音。":""}</p>
      ${scenes.length?`<p>在${c.name}，你練習了</p><ul>${scenes.map(l=>`<li><a href="conversation.html#${l.id}">${speakingSkills[l.id]}　↗</a></li>`).join("")}</ul>`:""}
      ${voices?`<a class="mail-audio" href="voice-diary.html#month-${page.key}-${c.lesson}">▶　回聽${c.name}的收藏 · ${voices} 段</a>`:""}
      ${route.length>1?`<p class="mail-route">${route.join("　·　")}</p>`:""}
      <button type="button" data-print disabled>下載明信片　↓</button>
      <p class="mail-disclaimer">圖片只含插畫、題句、月份與城市練習統計，不含私人聲音。</p>
      <span role="status"></span>`;
    const front=q(".mail-front"),save=q("[data-print]"),status=q("[role=status]");
    const canvas=await renderPrint(page,c,back);
    if(run!==generation||!front.isConnected)return;
    front.replaceChildren(canvas);
    save.disabled=false;
    save.textContent=back?"下載信件背面　↓":"下載明信片正面　↓";
    const filename="Well-Said-"+page.key+"-"+c.lesson+(back?"-letter":"")+".png";
    save.onclick=()=>canvas.toBlob(blob=>{
      if(!blob){status.textContent="暫時無法產生圖片，請再試一次。";return}
      const a=document.createElement("a");
      a.href=URL.createObjectURL(blob);a.download=filename;a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    },"image/png");
  }
  function update(){
    cover.innerHTML=[...page.cities.values()].map(p=>`<option value="${p.city.lesson}">${p.city.name}</option>`).join("");
    if(page===target && page.cities.has(requestedCity))cover.value=requestedCity;
    show();
  }
  q("[data-flip]").onclick=e=>{
    back=!back;
    e.currentTarget.setAttribute("aria-pressed",String(back));
    e.currentTarget.textContent=back?"翻回正面　·　看城市 ↻":"翻面　·　讀給自己的信 ↻";
    show();
  };
  cover.onchange=show;
  q("[data-month]").onchange=e=>{page=pages.find(p=>p.key===e.target.value);update()};
  update();
  if(target){
    try{
      if(target.key===monthOf(new Date(model.now.getFullYear(),model.now.getMonth()-1,1)))localStorage.setItem("wellsaid.journey.opened-month.v1",target.key);
    }catch{}
    q("h2").focus({preventScroll:true});
    const url=new URL(location.href);
    url.searchParams.delete("city");url.searchParams.delete("postcard");
    history.replaceState(history.state,"",url);
    host.scrollIntoView({block:"start"});
  }
}
