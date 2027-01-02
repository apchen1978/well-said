// Pass a fresh browser context. Works against both a local preview and GitHub Pages.
export default async function practiceFlow(page,base,width,snapshot=async()=>{}){
  const check=(ok,note)=>{if(!ok)throw Error(note)};
  const at=selector=>page.locator(selector);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const home=base+"/codex/";
  const fit=async label=>check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+" overflow");
  const height=()=>page.evaluate(()=>document.documentElement.scrollHeight);
  const open=async(selector)=>{
    await at(selector).first().waitFor({state:"attached"});
    if(await at(selector).first().evaluate(el=>!!el.closest(".today-folded"))){
      await page.getByRole("button",{name:/更多練習/}).click();
      check(await at(".today-more").getAttribute("aria-expanded")==="true","more exercises did not open");
    }
    await at(selector).first().evaluate(el=>{for(let a=el;a;a=a.parentElement)if(a.tagName==="DETAILS")a.open=true;});
    await at(selector).first().click();
  };
  await page.goto(home,{waitUntil:"domcontentloaded"});
  await page.waitForSelector(".home-nav",{state:"attached"});
  await fit("home");
  const tag = at(".start-tag");
  const guide = at("#start-guide");
  const badge = await tag.boundingBox();
  check(badge && badge.height >= 44 && badge.y + badge.height <= page.viewportSize().height,"guide visible on arrival");
  const progress = () => page.evaluate(()=>localStorage.getItem("wellsaid.conversations.v1"));
  const prior = await progress();
  await tag.press("Enter");
  await guide.waitFor();
  check(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth),"guide overflow");
  await page.keyboard.press("Escape");
  check(await tag.evaluate(el=>el===document.activeElement),"guide focus return");
  await tag.click();
  await guide.locator('[data-start=passport]').click();
  await at(".stamp-album").waitFor();
  await page.keyboard.press("Escape");
  await tag.click();
  await guide.locator('[data-start=speak]').click();
  await at('.ct-quick [data-ct=record]').waitFor();
  await at('.ct-quick [data-ct=exit]').click();
  check(await progress()===prior,"opening a guide awarded lesson credit");
  await tag.click();
  await guide.locator('[data-start=work]').click();
  await page.waitForFunction(()=>document.querySelector("#business")?.getBoundingClientRect().top<100);
  await page.goto(home,{waitUntil:"domcontentloaded"});
  await page.click('.today-more');
  await page.click('.learning-paths a[href="#business"]');
  await page.waitForFunction(()=>document.querySelector("#business")?.getBoundingClientRect().top<100);
  await fit("business");
  const cards=at(".work-choices > *");
  check(await cards.count()===6,"six routes");
  for(const [i,target] of [1,4,"order",2,3,"meeting"].entries()){
    await cards.nth(i).click();
    if(typeof target==="number"){
      await at('#practice-menu > summary').click();
      await at('#scenes button[aria-pressed=true]').first().waitFor();
      await page.waitForFunction(n=>document.querySelectorAll("#scenes button")[n-1]?.getAttribute("aria-pressed")==="true",target);
      check(await at("#reply").count()===1,"missing practice field");
    }else{
      await at('#business-lesson').waitFor();
      check(await at('.business-scene-nav [aria-current=true]').getAttribute("data-scene")===target,"wrong practice "+target);
    }
    await fit("scenario "+target);
    if (typeof target==="number") await page.goto(home+"#business",{waitUntil:"domcontentloaded"});
    else await page.click('[data-action="ws-home"]');
    await cards.first().waitFor();
  }
  await open("#nav-practice [data-action=lessons]");
  const list=at("#listen-choice");
  check(await list.locator("option").count()===39,"missing lesson");
  const today=await list.inputValue();
  const audio=at("#listen-stage audio");
  let max=0;
  const ids=new Set();
  for(let i=0;i<39;i++){
    await list.selectOption(String(i));
    check(await at(".lesson-card").count()===1,"one visible lesson");
    ids.add(await audio.getAttribute("data-lesson-audio"));
    await fit("listening "+i);
    max=Math.max(max,await height());
  }
  check(ids.size===39,"missing recording");
  check(await at("#listen-next").isDisabled(),"last lesson");
  await page.click("#listen-today");
  check(await list.inputValue()===today,"today changed");
  await list.selectOption("0");
  await page.click("#listen-next");
  check(await list.inputValue()==="1","next");
  await page.click("#listen-prev");
  const quiz=at(".lesson-card .eve-opt").first();
  if(await quiz.count()){
    await quiz.click();
    await at(".lesson-card .practice-recap").waitFor();
    await page.click("#listen-next");await page.click("#listen-prev");
    check(await quiz.isDisabled(),"forgot quiz answer");
  }
  await page.uncheck("#lesson-auto");
  await audio.dispatchEvent("ended");
  check(await list.inputValue()==="0","autoplay preference");
  await page.check("#lesson-auto");
  await audio.dispatchEvent("ended");
  await page.waitForFunction(()=>document.querySelector("#listen-stage audio")?.currentTime>0);
  check(await list.inputValue()==="1","autoplay");
  await page.click('[data-action=skim-jump]');
  await at("#reading-skim").waitFor();
  await page.goto(home,{waitUntil:"domcontentloaded"});
  await open('[data-action=ultimate]');
  await at("#daily-section").waitFor();
  let dailyMax=0;
  const blocks=await at("#daily-section option").count();
  for(let i=0;i<blocks;i++){
    check(await at("[data-daily-section]:visible").count()===1,"one daily section");
    await fit("daily "+i);
    dailyMax=Math.max(dailyMax,await height());
    if(i===0)await snapshot("daily");
    if(i+1<blocks)await page.click("#daily-next");
  }
  await page.click("#daily-prev");
  check(await at("#daily-section").evaluate(e=>e.selectedIndex)===blocks-2,"daily back");
  if(width===390)check(Math.max(max,dailyMax)<=844*8,"long page "+max+" / "+dailyMax);
  for(const [action,targets] of [["sw-open",["sw-speaking","sw-writing"]],["phrases-ref",["phrase-test","phrase-pairs"]]]){
    await page.goto(home,{waitUntil:"domcontentloaded"});
    await open('[data-action="'+action+'"]');
    for(const id of targets){
      await at('[data-action="practice-jump"][data-target="'+id+'"]').press("Enter");
      await page.waitForFunction(id=>document.activeElement?.id===id && document.activeElement.getBoundingClientRect().top<innerHeight,id);
      await fit(id);
    }
  }
  await page.goto(home,{waitUntil:"domcontentloaded"});
  await open('[data-action="grammar-ref"]');
  await open('[data-action="grammar-drill"]');
  const drills=at(".grammar-drill .grammar-quiz");
  await drills.first().locator("button").first().click();
  await drills.first().locator("button").last().click();
  check((await at(".practice-recap").innerText()).includes("已答 1 / 5"),"changed answer must not count twice");
  await at(".practice-recap button").click();
  check(await drills.nth(1).evaluate(el=>el===document.activeElement),"first unanswered question");
  await page.goto(home,{waitUntil:"domcontentloaded"});
  await open('[data-action="sw-item"]');
  const draft=at("#sw-text");
  await draft.fill("Could we move it to Friday?");
  await at(".sw-checklist input").first().check();
  check((await at("#sw-reflect").innerText()).includes("已勾選 1"),"self-check count");
  await at('[data-target="sw-text"]').click();
  check(await draft.evaluate(el=>el===document.activeElement && el.value.includes("Friday")),"return to draft");
  check(!errors.length,errors.join(", "));
  return {routes:6,lessons:ids.size,max,blocks,dailyMax};
}
