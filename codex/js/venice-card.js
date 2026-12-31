// The 25th city's keepsake contains only the published illustration and story.
// Create the PNG on demand; a learner's voice and history never enter the image.
export function venicePostcard(story) {
  return `<section class="venice-end" aria-label="威尼斯紀念明信片">
    <div class="reel-label"><b>VENEZIA　 /　 25</b><span>DAY 02　 05:37</span></div>
    <img class="lagoon-still" width="960" height="640" src="${story.soundscape.image}" alt="${story.soundscape.alt}">
    <div class="reel-copy">
      <p lang="en">${story.lastLine}</p>
      <p>${story.translation}</p>
      <div class="reel-cue" aria-hidden="true">大運河　·　清晨的碼頭</div>
      <div class="reel-actions">
        <button type="button" data-dawn>▶　聽尾聲 · 0:20</button>
        <button type="button" data-card>下載明信片 ↓</button>
      </div>
      <p class="reel-status" role="status"></p>
      <details><summary>對照聲音與台詞</summary>
        <p>水聲裡，Matteo 在昨天的錄音裡說：</p>
        <p lang="en">“Then you’re about ten minutes too late.”</p>
        <p>「那你大概晚了十分鐘。」木槌聲響起，接著是映秋的旁白。</p>
      </details>
    </div>
  </section>`;
}

export async function downloadPostcard(card) {
  const riad=card.classList.contains("marrakech-end");
  const still=card.querySelector("img");
  const film=card.querySelector("[data-film]")?.dataset.film;
  const quote={
    river:["I’m glad","you stayed."],
    portrait:["Look again.","That’s me now."],
    together:["Well,","we’re here now."]
  }[film];
  await still.decode();
  const canvas=document.createElement("canvas");
  canvas.width=1040;
  canvas.height=960;
  const c=canvas.getContext("2d");
  c.fillStyle="#fbf4e6";
  c.fillRect(0,0,1040,960);
  c.drawImage(still,40,40,960,640);
  c.fillStyle="#653456";
  c.font="bold 23px Georgia,serif";
  c.fillText(film?"P R A G U E    /    2 7":riad?"M A R R A K E C H    /    2 6":"V E N E Z I A    /    2 5",56,737);
  c.fillStyle="#1a3449";
  c.font="italic 44px Georgia,serif";
  c.fillText(film?quote[0]:riad?"Some colors belong to places.":"I came here to record the silence.",55,805);
  c.fillText(film?quote[1]:riad?"Others belong to people.":"I’m leaving with a story.",55,861);
  c.fillStyle="#78522e";
  c.font="22px Georgia,serif";
  c.fillText(film?"16:52     ·     The Photograph We Never Took":riad?"06:25     ·     The Color of Home":"05:37     ·     Before the City Wakes",56,919);
  c.textAlign="right";
  c.font="bold italic 31px Georgia,serif";
  c.fillText("Well Said",978,920);
  c.translate(880,795); c.rotate(-.14);
  c.strokeStyle="#683456"; c.lineWidth=3;
  for(const r of [78,70]){
    c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.stroke();
  }
  c.fillStyle="#683456"; c.textAlign="center";
  c.font=riad?"bold 15px Georgia,serif":"bold 21px Georgia,serif"; c.fillText(film?"PRAGUE":riad?"MARRAKECH":"VENICE",0,-22);
  c.font="italic bold 54px Georgia,serif"; c.fillText(film?"27":riad?"26":"25",0,33);
  const png=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!png)throw Error("postcard unavailable");
  if(!card.isConnected)return;
  const link=document.createElement("a");
  link.download=film?"Well-Said-Prague-27-"+film+".png":riad?"Well-Said-Marrakech-26.png":"Well-Said-Venice-25.png";
  link.href=URL.createObjectURL(png);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
