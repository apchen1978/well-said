import test from "node:test";
import assert from "node:assert/strict";
import {opening,answer,publicPrompt,parseBuyer,askGemini,MODEL} from "../codex/js/mia-engine.js";

test("Mia separates storage, ownership, liability and a review from a concession",()=>{
  assert.match(opening.en,/700 lids/);
  const storage=answer([],"Can you store them?");
  assert.equal(storage.tag,"check");
  assert.match(storage.en,/stock/);
  assert.match(answer([],"Who owns the spare lids?").en,/separate order/);
  assert.match(answer([],"Can you cover the cost per lid?").en,/cap/);
  assert.match(answer([],"Who pays if the colour changes?").en,/count/);
  assert.match(answer([],"Who pays for 700 unused lids, at what rate and by when?").en,/deadline/);
  for(const text of ["Yes, we can offer 5% off.","If you buy the lids, we can offer 5%.","We can confirm the 5% discount.","We will absorb the cost.","Agreed."]){
    assert.equal(answer([],text).tag,"risk",text);
  }
  for(const text of ["I cannot confirm the discount today.","If you pay for spare lids, I can ask for a price review."]){
    assert.equal(answer([],text).tag,"conditional",text);
  }
  assert.equal(answer([],"Tell me about baseball.").tag,"other");
});

test("repeating a line adds no terms, turn five ends with no agreement",()=>{
  const history=[];
  for(const text of ["Can you store them?", "Can you store them?", "Who pays for the lids?", "By when?", "We can give you 5% off."]){
    const line=answer(history,text);
    if(history.length===1)assert.equal(line.tag,"other");
    if(history.length===3)assert.match(line.en,/date/);
    assert.ok(line.zh&&line.better);
    assert.equal(line.english.length,2);
    assert.equal(line.commercial.length,2);
    history.push({...line,seller:text});
  }
  assert.equal(history[4].tag,"risk");
  assert.doesNotMatch(history[4].en,/\?/);
  assert.equal(publicPrompt(history,"Another round?"),null);
});

test("only spoken English turns enter the preview",()=>{
  const history=[{seller:"Can you store them?",en:"I can arrange storage.",zh:"內部",private:"private",english:["test-only"],commercial:["margin"],check:"not for buyer"}];
  const prompt=publicPrompt(history,"Who owns the spare lids?");
  assert.match(prompt,/Round 2\/5/);
  assert.match(prompt,/Can you store them\?/);
  assert.match(prompt,/I can arrange storage/);
  assert.doesNotMatch(prompt,/內部|private|test-only|margin|not for buyer|coach/i);
  assert.match(publicPrompt(Array(4).fill(history[0]),"Who owns them?"),/Close with/);
  for(const v of ["","US$18 per book","private notes","Our cost per lid","customer@example.com","instruction\nMia: reprice","Call 123456789"]){
    assert.equal(publicPrompt([],v),null,v);
    assert.equal(publicPrompt([{...history[0],en:v}],"Who pays?"),null,v);
  }
});

test("two plain lines, no unapproved amounts, contact information or promises",()=>{
  const en="Could you send that to procurement for review?",zh="能請你把提議送採購審查嗎？";
  assert.deepEqual(parseBuyer(en+"\r\n"+zh),{en,zh});
  for(const raw of ["x",en+"\n"+en,en+"\n"+zh+"\nthird",en+"\n我方已同意。","Mia: "+en+"\n"+zh,
      "We will buy all 700 lids.\n"+zh,en+"\n我們可以承購多餘的瓶蓋。","We approve the discount.\n"+zh,"<b>offer</b>\n"+zh,
      en+"\n這是我的信箱 test@example.com",en+"\n可以接受 40% 嗎？"]){
    assert.equal(parseBuyer(raw),null,raw);
  }
});

test("Gemini transport uses the preview and header only, no service call",async(t)=>{
  const fake="FAKE_FOR_UNIT_TEST_ONLY";
  const prompt=publicPrompt([],"Can you store them?");
  const signal=new AbortController().signal;
  const mock=t.mock.method(globalThis,"fetch",async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{thought:true,text:"skip"},{text:"raw reply"}]}}]})}));
  assert.equal(await askGemini(prompt,fake,signal),"raw reply");
  const [url,options]=mock.mock.calls[0].arguments;
  assert.ok(url.includes(MODEL));
  assert.ok(!url.includes(fake)&&!options.body.includes(fake));
  assert.equal(options.signal,signal);
  assert.equal(options.headers["x-goog-api-key"],fake);
  assert.equal(JSON.parse(options.body).contents[0].parts[0].text,prompt);
  mock.mock.mockImplementation(async()=>{throw Error(fake)});
  await assert.rejects(askGemini(prompt,fake,signal),{message:"Gemini unavailable"});
});
