// Quiet motion for Well Said: cards fade in and rise a few pixels the first time they scroll into view,
// and a correct answer gets one small pop. Nothing is hidden unless this script is running and the visitor
// has not asked for reduced motion; without JS (or without IntersectionObserver) every card simply shows.

const REDUCED = "(prefers-reduced-motion: reduce)";
const STAGGER_MS = 70;
const MAX_STAGGER = 3;
const SETTLE_MS = 700;

export function initMotion(app) {
  if (!app || typeof IntersectionObserver !== "function" || typeof MutationObserver !== "function") return;
  const reduced = window.matchMedia(REDUCED);
  if (reduced.matches) return;
  const root = document.documentElement;
  root.classList.add("motion-ready");
  // If the visitor switches to reduced motion while the page is open, drop everything at once.
  reduced.addEventListener?.("change", () => { if (reduced.matches) stopMotion(app); });

  const seen = new WeakSet();
  const reveal = (card, index = 0) => {
    io.unobserve(card);
    if (!card.classList.contains("m-wait")) return;
    card.style.setProperty("--d", `${Math.min(index, MAX_STAGGER) * STAGGER_MS}ms`);
    card.classList.add("is-in");
    // Once it has landed, give the card back to its normal styles so hover and layout are untouched.
    setTimeout(() => { card.classList.remove("m-wait", "is-in"); card.style.removeProperty("--d"); }, SETTLE_MS + index * STAGGER_MS);
  };
  let sweepTimer = 0;
  const scheduleSweep = () => {
    if (sweepTimer) clearTimeout(sweepTimer);
    sweepTimer = setTimeout(() => {
      app.querySelectorAll(".m-wait").forEach((card) => reveal(card, 0));
    }, 350);
  };
  const io = new IntersectionObserver((entries) => {
    const entering = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    entering.forEach((entry, index) => reveal(entry.target, index));
  }, { rootMargin: "320px 0px 320px 0px", threshold: 0 });

  const cardsOf = (nodes) => nodes.filter((node) => node.nodeType === 1 && node.matches?.(".card"));

  // A whole screen was drawn (home, a lesson page): cards below the fold wait for their turn.
  // One or two cards swapped in place (a level button, a scene button): no replay, they just appear.
  const watch = new MutationObserver((records) => {
    const added = cardsOf(records.flatMap((record) => [...record.addedNodes]));
    // A real screen change replaces most of the cards; a level switch swaps a few cards in place and must not replay.
    const total = app.querySelectorAll(":scope > .card").length;
    if (added.length < 3 || added.length < total * 0.6) return;
    const fold = (window.innerHeight || 800) + 220;
    for (const card of added) {
      if (seen.has(card)) continue;
      seen.add(card);
      if (card.getBoundingClientRect().top < fold) continue; // already near or on the first screen: never hide it
      card.classList.add("m-wait");
      io.observe(card);
    }
    scheduleSweep();
  });
  watch.observe(app, { childList: true });

  // The very first render happened before this ran.
  const first = cardsOf([...app.children]);
  if (first.length >= 3) {
    const fold = (window.innerHeight || 800) + 220;
    for (const card of first) {
      seen.add(card);
      if (card.getBoundingClientRect().top < fold) continue;
      card.classList.add("m-wait");
      io.observe(card);
    }
    scheduleSweep();
  }

  // Correct answers: one short pop on the feedback line (wrong answers stay as plain text).
  app.addEventListener("click", (event) => {
    const option = event.target.closest?.(".business-options button, .entry-options button, .entry-question button");
    if (!option) return;
    setTimeout(() => {
      const feedback = option.closest(".business-task, .entry-question")?.querySelector(".business-feedback.is-correct, .entry-feedback.is-correct");
      if (!feedback) return;
      feedback.classList.remove("m-pop");
      void feedback.offsetWidth; // restart the animation if the same answer is pressed again
      feedback.classList.add("m-pop");
      feedback.addEventListener("animationend", () => feedback.classList.remove("m-pop"), { once: true });
    }, 0);
  });
}

function stopMotion(app) {
  document.documentElement.classList.remove("motion-ready");
  app.querySelectorAll(".m-wait, .is-in, .m-pop").forEach((node) => node.classList.remove("m-wait", "is-in", "m-pop"));
}
