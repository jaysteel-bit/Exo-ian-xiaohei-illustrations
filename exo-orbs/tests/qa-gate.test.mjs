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
Object.assign(mutations, {
  "type-missing": (h) => h.replace(/<meta name="exo:type"[^>]*>/, ""),
  "type-unknown": (h) => h.replace('name="exo:type" content="learning-exa"', 'name="exo:type" content="banana"'),
  "border-wrong-color": (h) => h.replace("border:5px solid #60A5FA", "border:5px solid #10B981"),
  "border-missing": (h) => h.replace("border:5px solid #60A5FA", "border:0"),
});
const expect = { "type-missing": ["type-missing"], "type-unknown": ["type-unknown"], "border-wrong-color": ["border-color"], "border-missing": ["border-missing"], "font-fallback-and-cursive": ["font-generic", "font-external"], "wall-of-text-no-visual": ["no-visual", "wall-of-text"], "character-redrawn-inline": ["redrawn-character"], "sprite-edited": ["sprite-modified"], "horizontal-overflow": ["overflow-x"], "tiny-label-and-overlap": ["text-too-small"] };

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

// builder rejects missing / unknown type
const { buildPage } = await import("../scripts/build-explainer.mjs");
const page = JSON.parse(readFileSync(join(root, "examples/pages/ops-become-artifacts.json"), "utf8"));
for (const [label, type, want] of [["missing", undefined, "missing"], ["unknown", "banana", "unknown"]]) {
  let msg = ""; try { buildPage({ ...page, type }); } catch (e) { msg = e.message; }
  const ok = msg.includes(want) && msg.includes("learning-exa");
  console.log(`builder rejects ${label} type: ${ok ? "ok" : "FAIL"}`); if (!ok) bad++;
}
// company-wide gradient border passes; a solid fake of it is rejected
const cw = join(tmp, "company-wide.html"); writeFileSync(cw, buildPage({ ...page, type: "company-wide" }));
const rc = run(cw); console.log(`company-wide gradient border passes: ${rc.code === 0 ? "ok" : "FAIL"}`); if (rc.code !== 0) { bad++; console.log(rc.out); }
const fake = join(tmp, "company-wide-solid.html"); writeFileSync(fake, readFileSync(cw, "utf8").replace(/border:3px solid transparent;background:[^"]*border-box/, "border:5px solid #0A0A0A"));
const rf = run(fake); const okf = rf.code === 1 && rf.out.includes("[border-color]"); console.log(`company-wide with a plain black border is rejected: ${okf ? "ok" : "FAIL"}`); if (!okf) bad++;
// border widths: solid types 5px, company-wide 3px; a 3px solid border is too thin
const thin = join(tmp, "solid-3px.html"); writeFileSync(thin, good.replace("border:5px solid #60A5FA", "border:3px solid #60A5FA"));
const rt = run(thin); const okt = rt.code === 1 && rt.out.includes("[border-missing]"); console.log(`solid border left at 3px is rejected: ${okt ? "ok" : "FAIL"}`); if (!okt) bad++;
const thick = join(tmp, "company-wide-5px.html"); writeFileSync(thick, readFileSync(cw, "utf8").replace("border:3px solid transparent", "border:5px solid transparent"));
const rk = run(thick); const okk = rk.code === 1 && rk.out.includes("[border-missing]"); console.log(`company-wide spectrum thickened to 5px is rejected: ${okk ? "ok" : "FAIL"}`); if (!okk) bad++;
process.exit(bad ? 1 : 0);
