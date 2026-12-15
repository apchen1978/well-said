// Short placement checks for the vocabulary and grammar tracks. Questions are sampled across each
// level's own lessons (beginner → intermediate → advanced); the first level that is not yet
// comfortable is the suggested starting point. A rough guide, not a test score.
export const PLACEMENT_KEY = "wellsaid.course.placement.v1";
export const PLACEMENT_TRACKS = new Set(["vocab", "grammar"]);
export const BANDS = ["beginner", "intermediate", "advanced"];
const PER_BAND = { vocab: 4, grammar: 3 };
const PASS = 2 / 3;

const shuffle = (list, random) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// n items spread evenly over the list (so a band samples its whole range), with a random start.
export function spread(list, n, random = Math.random) {
  if (list.length <= n) return [...list];
  const step = list.length / n;
  const start = random() * step;
  return Array.from({ length: n }, (_, i) => list[Math.floor(start + i * step)]);
}

function vocabQuestion(item, pool, level, random) {
  const others = shuffle([...new Set(pool.map((w) => w.meaning).filter((m) => m && m !== item.meaning))], random).slice(0, 3);
  const options = shuffle([item.meaning, ...others], random);
  return { level: level.id, prompt: item.term, pos: item.pos ?? "", options, answer: options.indexOf(item.meaning) };
}

function grammarQuestion(q, level, random) {
  const order = shuffle(q.options.map((_, i) => i), random);
  return { level: level.id, prompt: q.q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export function buildPlacement(trackId, levels, random = Math.random) {
  if (!PLACEMENT_TRACKS.has(trackId)) return [];
  return BANDS.map((id) => levels.find((level) => level.id === id)).filter(Boolean).flatMap((level) => {
    const lessons = level.units.flatMap((unit) => unit.lessons);
    if (trackId === "vocab") {
      const pool = lessons.flatMap((lesson) => lesson.items).filter((item) => item.term && item.meaning);
      return spread(pool, PER_BAND.vocab, random).map((item) => vocabQuestion(item, pool, level, random));
    }
    const pool = lessons.flatMap((lesson) => lesson.topic?.quiz ?? []).filter((q) => q.q && q.options?.length > 1);
    return spread(pool, PER_BAND.grammar, random).map((q) => grammarQuestion(q, level, random));
  });
}

// answers[i] is the picked option index, or -1 for "not sure".
export function placementResult(questions, answers, levels) {
  const bands = BANDS.map((id) => {
    const level = levels.find((l) => l.id === id);
    const qs = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.level === id);
    const right = qs.filter(({ q, i }) => answers[i] === q.answer).length;
    return { id, label: level?.label ?? id, right, total: qs.length, pass: qs.length > 0 && right / qs.length >= PASS };
  }).filter((band) => band.total);
  const first = bands.find((band) => !band.pass);
  return { level: (first ?? bands.at(-1))?.id ?? "beginner", allPassed: !first, bands };
}

export function loadPlacement(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(PLACEMENT_KEY) ?? "{}") ?? {}; } catch { return {}; }
}
export function savePlacement(trackId, result, storage = globalThis.localStorage, now = Date.now()) {
  const all = loadPlacement(storage);
  all[trackId] = { level: result.level, allPassed: result.allPassed, bands: result.bands.map(({ id, right, total }) => ({ id, right, total })), at: now };
  try { storage?.setItem(PLACEMENT_KEY, JSON.stringify(all)); } catch { /* optional */ }
  return all;
}
