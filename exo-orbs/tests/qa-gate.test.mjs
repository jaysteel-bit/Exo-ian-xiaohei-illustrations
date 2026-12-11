// node tests/qa-gate.test.mjs  -> proves the QA gate passes the gold examples and fails each known bad-output class.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = join(root, "tests/.tmp"); mkdirSync(tmp, { recursive: true });
const good = readFileSync(join(root, "examples/pages/ops-become-artifacts.html"), "utf8");

const mutations = {
  "font-fallback-and-cursive": (h) => h.replace(/"ExoHand", "Patrick Hand", sans-serif/g, "Caveat, cursive").replace("<style>", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat"><style>'),
  "wall-of-text-no-visual": (h) => { let n = 0; return h.replace(/<svg class="scene"[\s\S]*?<\/svg>/g, (m) => (++n > 1 ? "" : m)).replace('<p class="caption">', `<p class="caption">${"Lots and lots of words about the system and how it works and why it matters. ".repeat(14)}`); },
  "character-redrawn-inline": (h) => h.replace(/<use href="#exo-orb-exo-ai"[^>]*\/>/, '<path d="M30 4 C46 4 54 18 53 36 C52 52 46 62 30 62 C14 62 7 52 7 36 C6 18 14 4 30 4 Z" fill="#000" transform="translate(60 120) scale(3)"/><circle r="3.6" cx="80" cy="200" fill="#fff"/>'),
  "sprite-edited": (h) => h.replace('id="exo-orb-flow-os"', 'id="exo-orb-flow-os" data-x="1"').replace(/(<symbol id="exo-orb-flow-os"[\s\S]*?)#1A2F6E/, "$1#FF00FF"),
  "horizontal-overflow": (h) => h.replace("<main>", '<main><div style="width:900px;height:10px;background:#eee"></div>'),
  "tiny-label-and-overlap": (h) => h.replace(/font-size="36\.0"/g, 'font-size="14.0"'),
};
const expect = { "font-fallback-and-cursive": ["font-generic", "font-external"], "wall-of-text-no-visual": ["no-visual", "wall-of-text"], "character-redrawn-inline": ["redrawn-character"], "sprite-edited": ["sprite-modified"], "horizontal-overflow": ["overflow-x"], "tiny-label-and-overlap": ["text-too-small"] };

const run = (file) => { const r = spawnSync(process.execPath, [join(root, "scripts/qa-explainer.mjs"), file, "--out", join(tmp, "out")], { encoding: "utf8" }); return { code: r.status, out: r.stdout + r.stderr }; };
let bad = 0;
const g = run(join(root, "examples/pages/ops-become-artifacts.html"));
console.log(`good example passes: ${g.code === 0 ? "ok" : "FAIL"}`); if (g.code !== 0) { bad++; console.log(g.out); }
for (const [name, fn] of Object.entries(mutations)) {
  const f = join(tmp, `${name}.html`); writeFileSync(f, fn(good));
  const r = run(f);
  const missing = expect[name].filter((c) => !r.out.includes(`[${c}]`));
  const ok = r.code === 1 && missing.length === 0;
  console.log(`bad fixture "${name}" is rejected with ${expect[name].join("+")}: ${ok ? "ok" : "FAIL " + (r.code === 0 ? "(passed!)" : "missing " + missing.join(","))}`);
  if (!ok) { bad++; console.log(r.out.split("\n").filter((l) => l.includes("FAIL")).join("\n")); }
}
process.exit(bad ? 1 : 0);
