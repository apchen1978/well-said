// The home page is many small modules with no build step. Listing them up front lets the browser
// fetch them side by side instead of discovering them one import at a time.
// Run after adding or removing an import: node scripts/update-preloads.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (file) => new URL(`../codex/${file}`, import.meta.url);
const IMPORT = /^(?:import|export)\s[^;"']*?from\s*["']\.\/([\w-]+\.js)["']|^import\s*["']\.\/([\w-]+\.js)["']/gm;

export function staticModules(entry = "app.js") {
  const seen = new Set([entry]);
  for (const file of seen) for (const m of readFileSync(at(`js/${file}`), "utf8").matchAll(IMPORT)) seen.add(m[1] ?? m[2]);
  seen.delete(entry);
  return [...seen];
}
// An inline script waits for the stylesheets above it, so the cover paints before the modules compete for the line.
export function preloadBlock() {
  const first = new Set(["city-cover.js", ...staticModules("city-cover.js")]);
  const list = files => JSON.stringify([...files].map(file=>file.slice(0,-3)).join(" "));
  return `  <script>
    function preloadModules(names) {
      for (const file of names.split(" ")) {
        const link = document.createElement("link");
        link.rel = "modulepreload";
        link.href = "js/" + file + ".js";
        document.head.append(link);
      }
    }
    preloadModules(${list(first)});
    function preloadCourses() {
      preloadModules(${list(staticModules().filter(file=>!first.has(file)))});
    }
  </script>`;
}
export const MARKS = ["  <!-- preloads: node scripts/update-preloads.mjs -->", "  <!-- /preloads -->"];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = readFileSync(at("index.html"), "utf8"), eol = html.includes("\r\n") ? "\r\n" : "\n";
  const lines = html.split(/\r?\n/), from = lines.indexOf(MARKS[0]), to = lines.indexOf(MARKS[1]);
  if (from < 0 || to < from) throw new Error("preload marks not found in codex/index.html");
  lines.splice(from + 1, to - from - 1, ...preloadBlock().split("\n"));
  writeFileSync(at("index.html"), lines.join(eol));
  console.log(`${staticModules().length} modules listed`);
}
