import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { lessons, recordingScripts, cityOf, conversationLocale, conversationRecording } from "../codex/js/conversations.js";

const read = name => readFileSync(new URL("../codex/" + name, import.meta.url));
const manifest = JSON.parse(read("audio/conversations-v1/manifest.json"));
const bank = JSON.parse(read("audio/manifest.json"));

test("every conversation take matches its text, speaker order and accent", () => {
  assert.equal(recordingScripts.length, lessons.length+87);
  assert.equal(Object.keys(manifest).length, recordingScripts.length);
  for (const item of recordingScripts) {
    const uk = cityOf(item.id)?.en === "London";
    assert.equal(conversationLocale(item), uk ? "en-GB" : "en-US");
    const dialog = Object.values(bank.groups).find(g =>
      g.accent === (uk ? "UK" : "US") && g.roles.includes("W") && g.roles.includes("M")
    );
    assert.ok(dialog);
    const { voices, transcript, audio } = manifest[item.id];
    const text = [...item.lines.map(([en])=>en), item.example];
    assert.equal(transcript, createHash("sha256").update(JSON.stringify(text)).digest("hex"),item.id);
    const first = item.speakFirst ? "M" : "W";
    const other = first === "M" ? "W" : "M";
    const roles = {
      sugarloaf:["M2","W","M"],"sugarloaf-mic":["M","W","M2","M"],"sugarloaf-coach":["M","M2","W","M"],"sugarloaf-sand":["M","W","M2","M"],
      kyoto:["M","W2","M","W2","M"],nishikiegg:["M","W2","M","W2","M"],plumrib:["M","M2","M","M2","M"],
      kamoreturn:["W2","M2","M"],"kamoreturn-shop":["M","M2","W2","M"],"kamoreturn-bridge":["M","W2","M2","M"],"kamoreturn-later":["M","M2","W2","M"],
      boatphoto:["M","M2","M","M2","M"],oldprint:["W","M2","M"],"oldprint-each":["M","W","M2","M"],"oldprint-home":["M","M2","W","M"],"oldprint-private":["M","W","M2","M"],
      cusco:["M","M2","M","M2","M"],valleytrain:["M","M2","M","M2","M"],cloudridge:["M","M2","M","M2","M"],
      sanpedroweave:["W2","M2","M"],"sanpedroweave-fiber":["M","W2","M2","M"],"sanpedroweave-size":["M","M2","W2","M"],"sanpedroweave-rights":["M","W2","M2","M"],
      poblacion:["W","M2","M"],"poblacion-warning":["M","M2","W","M"],
      "poblacion-split":["M","W","M2","M"],"poblacion-update":["M","M2","W","M"],
      rosebooks:["M2","W","M"],"rosebooks-split":["M","M2","W","M"],
      "rosebooks-returns":["M","W","M2","M"],"rosebooks-trial":["M","M2","W","M"],
      newtaipei:["M","M2","M","M2","M"],linwindow:["M","M2","M","M2","M"],sanchong:["M","M2","M","M2","M"],
      jiufentape:["W","M2","M"],"jiufentape-private":["M","M2","W","M"],
      "jiufentape-room":["M","W","M2","M"],"jiufentape-cut":["M","M2","W","M"],
      ninthbowl:["W2","W","M"],"ninthbowl-quote":["M","W2","W","M"],
      "ninthbowl-glaze":["M","W","W2","M"],"ninthbowl-date":["M","W2","W","M"],
      beijing:["M","M2","M","M2","M"],paperlight:["M","M2","M","M2","M"],paperbird:["M","M2","M","M2","M"],
      inkedition:["W2","M2","M"],"inkedition-permission":["M","W2","M2","M"],
      "inkedition-proof":["M","M2","W2","M"],"inkedition-date":["M","W2","M2","M"],
      gastowntrial:["M2","W","M"], "gastowntrial-pack":["M","M2","W","M"],
      "gastowntrial-quote":["M","M2","W","M"], "gastowntrial-restock":["M","M2","W","M"],
      lastframe:["M2","W","M"], "lastframe-river":["M","M2","W","M"],
      "lastframe-portrait":["M","W","M2","M"], "lastframe-together":["M","W","M2","M"],
      marrakech:["M","W2","M","W2","M"], madder:["M","W2","M","W2","M"], woollight:["M","M2","M","W2","M"],
      rugorder:["M2","W2","M"], "rugorder-range":["M","M2","W2","M"],
      "rugorder-trial":["M","W2","M2","M"], "rugorder-batch":["M","M2","W2","M"],
      venice:["M","M2","M","M2","M"], cicchetti:["M","M2","M","M2","M"], squero:["M","M2","M","M2","M"],
      soundrights:["W2","M2","M"], "soundrights-scope":["M","W2","M2","M"],
      "soundrights-consent":["M","M2","W2","M"], "soundrights-terms":["M","W2","M2","M"],
      pilotorder:["W2","W","M"], "pilotorder-range":["M","W","W2","M"], "pilotorder-cost":["M","W2","W","M"], "pilotorder-time":["M","W2","W","M"],
      rainplan:["W2","W","M"], "rainplan-space":["M","W2","W","M"],
      "rainplan-fee":["M","W","W2","M"], "rainplan-sign":["M","W2","W","M"],
      istanbul:["M","M2","M","M2","M"], lokum:["M","M2","M","M2","M"],
      mosaic:["M","W2","M","W2","M"], lanterns:["M2","W2","M"],
      "lanterns-color":["M","W2","M2","M"], "lanterns-six":["M","M2","W2","M"], "lanterns-time":["M","W2","M2","M"],
      nata:["M","W2","M","W2","M"], forno:["W2","W","M"],
      "forno-time":["M","W2","W","M"], "forno-split":["M","W","W2","M"], "forno-reserve":["M","W2","W","M"],
      baires:["M","M2","M","M2","M"], dorrego:["M","M2","M","M2","M"],
      hemline:["W","M2","M"], "hemline-first":["M","M2","W","M"],
      "hemline-cost":["M","M2","W","M"], "hemline-backup":["M","W","M2","M"],
      klcc:["W","W2","M"], "klcc-light":["M","W2","W","M"],
      "klcc-care":["M","W2","W","M"], "klcc-trial":["M","W","W2","M"],
      cabin:["W","M2","M"], "cabin-view":["M","M2","W","M"],
      "cabin-light":["M","W","M2","M"], "cabin-trial":["M","M2","W","M"],
      hudson:["M2","W","M"], "hudson-touch":["M","W","M2","M"],
      "hudson-stock":["M","M2","W","M"], "hudson-needs":["M","W","M2","M"],
      maison:["W","M2","M"], "maison-craft":["M","W","M2","M"],
      "maison-home":["M","M2","W","M"], "maison-retail":["M","W","M2","M"],
      watershed:["W","W2","M"], "watershed-weave":["M","W","W2","M"],
      "watershed-pattern":["M","W","W2","M"], "watershed-runner":["M","W2","W","M"],
      vila:["W","M2","M"], "vila-taste":["M","W","M2","M"],
      "vila-trial":["M","M2","W","M"], "vila-restock":["M","W","M2","M"],
      rocks:["W","M2","M"], "rocks-walk":["M","M2","W","M"],
      "rocks-project":["M","M2","W","M"], "rocks-coffee":["M","W","M2","M"],
      huaqiang:["M","M2","M","M2","M"], smartsuite:["W","M2","M"],
      "smartsuite-call":["M","M2","W","M"], "smartsuite-sleep":["M","W","M2","M"], "smartsuite-arrival":["M","W","M2","M"],
      salone:["M","M2","M","M2","M"], studio:["M2","W","M"],
      "studio-linen":["M","M2","W","M"], "studio-color":["M","W","M2","M"], "studio-life":["M","M2","W","M"],
      tsukiji:["M","M2","M","M2","M"],
      ginza:["W","M2","M"], kowloon:["W","M2","M"], heimtextil:["W","M2","M"],
      "ginza-budget":["M","M2","W","M"], "ginza-keep":["M","W","M2","M"],
      "kowloon-split":["M","W","M2","M"], "kowloon-pickup":["M","W","M2","M"],
      "heimtextil-sample":["M","W","M2","M"], "heimtextil-spec":["M","M2","W","M"],
      soma:["M","W","M","W2","W","M","W2","M"],
      mockroom:["M2","W","M","M2","W","M","M2","M","M2","M"],
    }[item.id] ?? [first,other,first,other,"M"];
    const guests = {W2:"en-US-JennyNeural", M2:"en-US-ChristopherNeural"};
    if(item.id==="ipanemalive")guests.M="en-US-ChristopherNeural";
    if(["kyoto","nishikiegg","plumrib","kamoreturn","cusco","sanpedroweave","valleytrain","cloudridge","beijing","paperlight","paperbird","inkedition","istanbul","lokum","mosaic","lanterns","venice","cicchetti","squero","soundrights","marrakech","madder","woollight","rugorder"].includes(item.id.split("-")[0]))guests.M="en-US-AriaNeural";
    assert.deepEqual(voices, roles.map(role=>guests[role] ??
      dialog.voices.find(v=>v.role===role).voice
    ));
    const hash = createHash("sha256");
    let turns = 0;
    for (const key of [...item.lines.keys(),"example","all"]) {
      const bytes = read(conversationRecording(item,key));
      assert.ok(bytes.length > 4000,item.id + " " + key);
      assert.equal(bytes[0],0xff);
      hash.update(bytes);
      if (key==="all") {
        // 48 kbps, one gap between turns, no long trailing pauses.
        const extra = (bytes.length-turns)/6000;
        const gaps = item.lines.length - 1;
        assert.ok(extra > (1.4/3)*gaps && extra < 0.7*gaps,item.id);
      } else if (key!=="example") turns+=bytes.length;
    }
    assert.equal(hash.digest("hex"),audio,item.id);
  }
});

test("slowing a conversation recording changes only the live clip",async()=>{
  const players=[];
  globalThis.Audio=class {
    constructor(){players.push(this);}
    play(){return Promise.resolve();}
    pause(){}
  };
  globalThis.localStorage={getItem:()=>null};
  const audio=await import("../codex/js/audio.js?city-rate");
  const first=audio.playFile("clip.mp3",1);
  audio.setRecordingRate(.86);
  assert.equal(players[0].playbackRate,.86);
  assert.equal(players[0].preservesPitch,true);
  players[0].onended();
  assert.equal(await first,true);
  audio.setRecordingRate(1);
  assert.equal(players[0].playbackRate,.86);
  const second=audio.playFile("next.mp3");
  assert.equal(players[1].playbackRate,1);
  audio.stop();
  assert.equal(await second,false);
});
