export const PROGRESS_KEY = "wellsaid.course.v1";
export function loadProgress(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(PROGRESS_KEY) ?? "{}") ?? {}; } catch { return {}; }
}
