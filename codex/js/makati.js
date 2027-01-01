// Fixed fictional teaching case. Only the selected Poblacion path may add an action to the recap.
export const taxiLines=[
  [0,"Isabel","Do you know what I remember most about that day?","你知道，那天我記得最清楚的是什麼嗎？"],
  [5.63,"Daniel","What was it?","是什麼？"],
  [7.61,"Isabel","They brought their lunches. They thought they’d be working all day.","他們都帶了便當來。以為那天會忙上一整天。"],
  [12.93,"Daniel","I’m glad you told me. I’ll flag any risks as soon as I know about them.","謝謝妳告訴我。一發現風險，我就會提醒妳。"],
  [19.09,"Isabel","I can plan around bad news. I can’t plan around silence.","壞消息，我還能想辦法安排。沒有消息，我就什麼都安排不了。"]
];
export const fieldNotes=[
  ["makati-jeep","街頭 · Jeepney","Does this jeepney go along the avenue?","這輛吉普尼會沿著這條大道開嗎？","吉普尼是菲律賓常見的大眾運輸工具。搭乘前先問路線，再確認下車地點。"],
  ["makati-night","夜景 · Skyline","What should I tell the team if the shipment is at risk?","如果出貨有風險，我該怎麼向團隊說明？","試著站在接到壞消息的人那一邊想。什麼資訊會讓你還有時間調整人力？"],
  ["makati-sisig","餐桌 · Sisig","Could we have the calamansi on the side?","可以把菲律賓小柑橘另外放嗎？","這桌點了鐵板 sisig。on the side 可以用來請店家把配料另外放，讓每個人自己決定要加多少。"]
];
export function fieldBook(){
  return `<details class="mk-notes"><summary>馬卡蒂街景手記　·　看三幅畫，聽三句英文</summary>
  <div class="mk-buttons">${fieldNotes.map((n,i)=>`<button type="button" data-mk-note="${i}" aria-pressed="${i===0}">${n[1]}</button>`).join("")}</div>
  <div data-leaf>${leaf(0)}</div></details>`;
}
function leaf(i){
  const [file,name,en,zh,body]=fieldNotes[i];
  return `<img src="images/${file}.webp" alt="${name}"><blockquote lang="en">${en}</blockquote><p>${zh}</p>
    <button type="button" data-nt="makati-note${i}">▶　聽這一句</button><small role="status"></small><p>${body}</p>`;
}
const branches={
  "poblacion-warning":["提前預警","盡可能提前兩個工作天是 Carlo 的需求，不能當成已保證的通知期。","You requested two working days’ notice where possible. We have not agreed on a guaranteed notice period."],
  "poblacion-split":["分批可行性","先評估首批二十間的配套和運費。Isabel 有興趣，不代表已同意拆單。","We discussed a possible first phase for twenty fully equipped rooms. The item list, feasibility and freight costs still need confirmation."],
  "poblacion-update":["回報時間","你已答應明天馬尼拉時間中午前給進度，並副本給 Carlo。這和保證到貨是兩回事。","I’ll copy Carlo on a status update by noon tomorrow, Manila time, even if the delivery date is still open."]
};
export function brief(id){
  const path=Object.hasOwn(branches,id)?branches[id]:null;
  const body=[
    "Dear Isabel,",
    "Thank you for explaining what happened on your previous project. I understand why early warning matters.",
    "Your target is delivery to the hotel by September 18 for the first twenty rooms. We have not confirmed that date. Could you send the item list for those rooms?",
    "The 5% discount and payment 60 days after acceptance are requests, not approved terms. Could you clarify who signs off on acceptance, the criteria and the review period?",
    path?.[2],
    "I’ll let you know as soon as I become aware of any risks.",
    "Best regards,\nDaniel"
  ].filter(Boolean).join("\n\n");
  return {label:path?.[0]||"共同事項",note:path?.[1]||"找不到上次選擇，這裡只列共同事項。",body};
}
export const checks=[
  ["九月十八日","We’ll deliver to the hotel by September 18.","September 18 is your requested delivery date.",1,"買方希望那天送達。工廠排程、運輸和收貨安排尚未核實。"],
  ["5% 折扣","The discount still needs approval.","We’ve agreed to take five percent off.",0,"主管尚未核准，也沒有已送審的紀錄。"],
  ["六十天的起算點","We can offer sixty days from delivery.","You requested sixty days from acceptance.",1,"買方提出的是驗收後六十天。到貨不等於驗收，起算條件還要書面確認。"]
];
function subtitle(i){
  const [,speaker,line,zh]=taxiLines[i];
  return `<small>${speaker}</small><p lang="en">${line}</p><p>${zh}</p>`;
}
export function closing(id){
  const record=brief(id);
  return `<section class="bj-phone mk-night">
    <small>21:15　／　車來以前</small><figure><img src="images/makati-taxi.webp" alt="雨後的 Poblacion，Isabel 和 Daniel 在騎樓等車。"></figure>
    <div data-caption>${subtitle(0)}</div>
    <button type="button" data-mk-end data-nt="makati-taxi">▶　聽她說完</button><small role="status">英文合成配音 · 約 26 秒</small>
    <details><summary>讀完整對話</summary>${taxiLines.map((_,i)=>subtitle(i)).join("")}</details>
    <p>車門關上。Daniel 翻開簡報，把第一頁的價格表往後挪了一頁。在最前面，他寫下三個字：誰先知道？</p>
    </section>
    <section class="mk-notes"><small>21:40　／　THE FOLLOW-UP</small>
    <h3>這封信，哪一句可以寫？</h3><p>你的路線 · ${record.label}</p><p>${record.note}</p>
    ${checks.map(([topic,a,b],i)=>`<div class="mk-check"><b>${i+1}　${topic}</b>
      ${[a,b].map((line,n)=>`<button type="button" data-mk-check="${i}" data-option="${n}" aria-pressed="false" lang="en">${line}</button>`).join("")}
      <p role="status"></p></div>`).join("")}
    <details><summary>讀 Daniel 的會後信 · ${record.label}</summary><p class="mk-mail" lang="en">${record.body}</p>
    <p>示範信件採用這次對話中的條件，沒有寄出。實際使用時請核對日期與負責人。</p></details>
    <button type="button" data-table-again>回餐桌換個回應 →</button></section>`;
}
export function noteAction(button){
  if(button.dataset.mkNote!==undefined){
    const parent=button.closest(".mk-notes");
    for(const b of parent.querySelectorAll("[data-mk-note]"))b.setAttribute("aria-pressed",String(b===button));
    parent.querySelector("[data-leaf]").innerHTML=leaf(+button.dataset.mkNote);
  }else{
    const parent=button.closest(".mk-check"), [, , ,answer,why]=checks[+button.dataset.mkCheck];
    for(const b of parent.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===button));
    const matches=answer===+button.dataset.option;
    parent.dataset.matches=String(matches);
    parent.querySelector("p").textContent=(matches?"符合對話。":"這樣會讓對方誤會。")+why;
  }
}
export function taxiCue(button,t){
  const i=taxiLines.findLastIndex(row=>row[0]<=t);
  if(i<0||button.dataset.cue===String(i))return;
  button.dataset.cue=String(i);
  button.previousElementSibling.innerHTML=subtitle(i);
}
