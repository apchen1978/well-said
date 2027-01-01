// 有網路時，程式殼與題庫走網路優先，題庫更新會生效。
// 安裝只預先快取程式殼與資料。圖片與音檔在第一次成功載入後改為 cache-first，
// 已看過的圖、已聽過的音檔可離線再使用。手機音檔的 Range 要求會從完整快取切出 206。
const CACHE = "toeic950-codex-v307";
// 音檔放在獨立快取：網站更新（版本號變動）不會清掉已下載的離線音檔。
const MEDIA_CACHE = "toeic950-audio-offline";
const SHELL = [
  "js/english-voice.js", "js/say-better.js", "english-voice.css",
  "js/collection.js", "js/yearbook.js", "collection.css", "js/moment.js", "js/moment-plan.js", "js/moment-scenes.js", "js/moment-tape.js", "moment.css",
  "js/adaptive.js", "js/adaptive-ui.js", "js/course-progress.js", "js/pathways.js", "js/learning-prefs.js", "pathways.css",
  "js/reunion.js", "js/journey-months.js", "js/journey-postcards.js",
  "voice-diary.html", "voice-diary.css", "js/diary-store.js", "js/diary-keep.js", "js/voice-diary.js", "js/diary-backup.js",
  "triangle.html","triangle.css","js/triangle.js","js/two-tables.js","js/triangle-model.js","js/back-to-table.js","js/counter-room.js","js/counter-wire.js",
  "ai-guide.css", "js/ai-guide.js",
  "deal-guide.css","js/coach-evidence.js","js/deal-guide.js","js/deal-progress.js","js/review-brief.js","js/market-fx.js","js/ohio-coach.js","js/order-coach.js","js/mia-funding.js","js/alternatives.js","alternatives.css","js/deal-ticket.js","js/london.js","london.css",
  "js/radar-terms.js","js/radar-briefs.js","js/buyers.js","js/buyer-table.js","mia.html", "mia.css", "js/mia.js", "js/table-model.js", "js/table-session.js", "js/mia-bridge.js", "js/mia-engine.js",
  "negotiation.html", "negotiation.css", "js/negotiation.js", "js/studio-voice.js", "js/studio-clips.js", "js/negotiation-tape.js", "js/tape-coaches.js", "negotiation-tape.css", "js/negotiation-judge.js", "js/negotiation-rules.js", "js/negotiation-ep2.js", "js/negotiation-ep3.js", "js/negotiation-ep4.js", "js/negotiation-voices.js",
  "./",
  "index.html",
  "styles.css", "well-said.css", "conversation.html", "conversation.css", "city.css", "js/conversations.js", "js/city-cover.js", "js/pitch-clock.js", "js/city-guide.js", "js/city-stamps.js","js/city-stories.js","js/venice-card.js","js/marrakech.js","js/prague.js","js/rose-letter.js", "js/makati.js", "js/andes.js", "js/bali.js", "js/kyoto.js", "js/rio.js", "js/rio-tape.js", "js/conversation-progress.js", "js/conversation-view.js", "js/city-encores.js", "js/city-tape.js", "js/short-tasks.js", "js/city-cuts.js", "city-tape.css", "js/conversation-review.js", "js/conversation-take.js", "call.html", "call.css", "js/call-view.js", "js/daily-call.js", "js/mini-tape.js", "js/voice-day.js", "js/voice-meter.js", "js/driver-practice.js", "buyer-call.html", "js/buyer-call.js", "js/buyer-call-view.js", "buttons.css", "course.css",
  "manifest.webmanifest",
  "js/journey.js", "journey.css", "js/daybook.js", "js/app.js", "js/course.js", "js/course-view.js", "js/lesson-depth.js", "js/lesson-depth-core.js", "js/lesson-depth-audio.js","js/return-plan.js", "js/course-srs.js", "js/grammar-why.js", "js/course-glossary.js", "js/course-goal.js", "js/course-recap.js", "js/course-mg.js", "js/biz-warmup.js", "js/backbar.js", "js/reading-links.js", "js/course-placement.js", "js/reading-summaries.js", "js/business-scenarios.js", "js/business-view.js",
  "js/site-share.js",
  "js/entry-levels.js",
  "js/level-guide.js",
  "js/motion.js",
  "js/resume.js",
  "js/entry-vocab.js",
  "js/entry-phrases.js",
  "js/entry-grammar.js",
  "js/vocabulary.js",
  "js/grammar.js",
  "js/vocab-picks.js",
  "js/preexam.js",
  "js/srs.js",
  "js/listening-lessons.js",
  "js/audio.js",
  "js/scoring.js",
  "js/skills.js",
  "js/timer.js",
  "js/eve-study.js",
  "js/eve-zh.js",
  "js/ultimate.js",
  "js/speak-write.js",
  "js/sw-view.js",
  "js/tone-calibration.js",
  "js/tone-view.js",
  "js/meeting-kit.js", "js/meeting-audio.js",
  "js/meeting-view.js",
  "js/portfolio.js",
  "js/portfolio-view.js",
  "js/quick-form.js",
  "js/official-listening.js",
  "js/listening-times.js",
  "js/mock-section.js",
  "js/graphic.js",
  "js/tips.js",
  "js/pace.js",
  "js/reading-rotation.js",
  "js/abilities.js",
  "js/offline.js",
  "js/phrases.js",
  "js/industry-packs.js",
  "js/drill.js",
  "js/plan.js",
  "js/not-questions.js",
  "js/question-types.js",
  "js/part-guide.js",
  "js/choice-legacy.js",
  "js/choice-order-v3.js",
  "js/choice-order-v4.js",
  "data/questions.json",
  "audio/manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png"
];
const MEDIA = /\.(?:png|jpe?g|webp|gif|svg|mp3|m4a|wav|ogg)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Revalidate even when the browser still has a fresh copy of the previous release.
    const files = SHELL.map(path => new Request(new URL(path, self.location.href), { cache: "no-cache" }));
    await cache.addAll(files);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("toeic950-codex-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function byteRange(header, total) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match) return null;
  const startText = match[1];
  const endText = match[2];
  if (startText === "" && endText === "") return null;
  if (startText === "") {
    const suffix = Number(endText);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, total - suffix), end: total - 1 };
  }
  const start = Number(startText);
  const end = endText === "" ? total - 1 : Number(endText);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) return { invalid: true };
  return { start, end: Math.min(end, total - 1) };
}

async function ranged(response, request) {
  const header = request.headers.get("range");
  if (!header) return response;
  const buffer = await response.arrayBuffer();
  const range = byteRange(header, buffer.byteLength);
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  if (!range) return new Response(buffer, { status: 200, statusText: "OK", headers });
  if (range.invalid) {
    headers.set("Content-Range", `bytes */${buffer.byteLength}`);
    return new Response(null, { status: 416, statusText: "Range Not Satisfiable", headers });
  }
  const slice = buffer.slice(range.start, range.end + 1);
  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${buffer.byteLength}`);
  headers.set("Content-Length", String(slice.byteLength));
  return new Response(slice, { status: 206, statusText: "Partial Content", headers });
}

async function cacheFirstMedia(request) {
  // Refresh only the revised Vancouver illustrations, not saved offline audio.
  const url = new URL(request.url);
  const changed = /\/(?:life-vancouver(?:-480)?|city-(?:granvillemarket|seawallwalk|gastowntrial))\.webp$/.test(url.pathname);
  if(changed)url.search="?art=296";
  let full = changed ? await caches.match(url.href) : await caches.match(request, { ignoreSearch: true });
  if (!full) {
    const response = await fetch(url.href);
    if (!response.ok || response.status !== 200) return response;
    const cache = await caches.open(MEDIA_CACHE);
    await cache.put(url.href, response.clone());
    full = response;
  }
  return ranged(full, request);
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.status !== 206) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
    }
    return response;
  } catch {
    const hit = await caches.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === "navigate") {
      const shell = await caches.match("index.html");
      if (shell) return shell;
    }
    return new Response("Offline", { status: 503, statusText: "Offline" });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(MEDIA.test(url.pathname) ? cacheFirstMedia(request) : networkFirst(request));
});
