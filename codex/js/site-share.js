// Always share the public learning homepage, never a preview URL or learner state.
export const SHARE_URL = "https://apchen1978.github.io/well-said/codex/";
const shareData = { title: "Well Said · English for Life & Work", url: SHARE_URL };

export async function shareWellSaid(browser) {
  if (typeof browser.share === "function") {
    try {
      await browser.share(shareData);
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
    }
  }
  try {
    await browser.clipboard.writeText(SHARE_URL);
    return "copied";
  } catch {
    return "manual";
  }
}

if (typeof document !== "undefined") {
  const button = document.querySelector("#share-site");
  const status = document.querySelector("#share-status");
  const dialog = document.querySelector("#share-link");
  const urlField = document.querySelector("#share-url");
  urlField.value = SHARE_URL;
  button.hidden = false;
  let sharing = false;

  button.addEventListener("click", async () => {
    if (sharing) return;
    sharing = true;
    status.textContent = "";
    try {
      const result = await shareWellSaid(navigator);
      if (result === "copied") status.textContent = "已複製 Well Said 連結，可以貼給朋友。";
      if (result === "manual") {
        dialog.showModal();
        urlField.select();
      }
    } finally {
      sharing = false;
    }
  });
}
