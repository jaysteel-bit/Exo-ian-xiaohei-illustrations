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
const cw = join(tmp, "company-wide.html"); writeFileSync(cw, buildPage({ ...page, type: "company-wide", artifact: { ...page.artifact, artifactId: "CO-20261211-001", typeDetail: undefined } }));
const rc = run(cw); console.log(`company-wide gradient border passes: ${rc.code === 0 ? "ok" : "FAIL"}`); if (rc.code !== 0) { bad++; console.log(rc.out); }
const fake = join(tmp, "company-wide-solid.html"); writeFileSync(fake, readFileSync(cw, "utf8").replace(/border:3px solid transparent;background:[^"]*border-box/, "border:5px solid #0A0A0A"));
const rf = run(fake); const okf = rf.code === 1 && rf.out.includes("[border-color]"); console.log(`company-wide with a plain black border is rejected: ${okf ? "ok" : "FAIL"}`); if (!okf) bad++;
// border widths: solid types 5px, company-wide 3px; a 3px solid border is too thin
const thin = join(tmp, "solid-3px.html"); writeFileSync(thin, good.replace("border:5px solid #60A5FA", "border:3px solid #60A5FA"));
const rt = run(thin); const okt = rt.code === 1 && rt.out.includes("[border-missing]"); console.log(`solid border left at 3px is rejected: ${okt ? "ok" : "FAIL"}`); if (!okt) bad++;
const thick = join(tmp, "company-wide-5px.html"); writeFileSync(thick, readFileSync(cw, "utf8").replace("border:3px solid transparent", "border:5px solid transparent"));
const rk = run(thick); const okk = rk.code === 1 && rk.out.includes("[border-missing]"); console.log(`company-wide spectrum thickened to 5px is rejected: ${okk ? "ok" : "FAIL"}`); if (!okk) bad++;

// ---- artifact strip, exo-artifact JSON, banned text ----
const read = (n) => readFileSync(join(root, `examples/pages/${n}.html`), "utf8");
const jsonEdit = (fn) => (h) => h.replace(/(<script type="application\/json" id="exo-artifact">)([\s\S]*?)(<\/script>)/, (_m, a, body, c) => { const o = JSON.parse(body); fn(o); return a + JSON.stringify(o) + c; });
const strict = {
  "strip-removed": ["ops-become-artifacts", (h) => h.replace(/<div class="strip" data-exo-strip>[\s\S]*?<\/div>/, ""), ["strip-missing"]],
  "json-block-removed": ["ops-become-artifacts", (h) => h.replace(/<script type="application\/json" id="exo-artifact">[\s\S]*?<\/script>/, ""), ["artifact-json-missing"]],
  "json-block-corrupt": ["ops-become-artifacts", (h) => h.replace('{"pageId"', '{pageId'), ["artifact-json-invalid"]],
  "next-step-over-10-words": ["ops-become-artifacts", jsonEdit((o) => { o.nextStep = "one two three four five six seven eight nine ten eleven"; }), ["next-step-long"]],
  "next-step-missing": ["ops-become-artifacts", jsonEdit((o) => { delete o.nextStep; }), ["artifact-invalid"]],
  "urgent-without-deadline": ["stop-and-flag", jsonEdit((o) => { delete o.typeDetail.deadline; }), ["urgent-detail"]],
  "urgent-without-owner": ["stop-and-flag", jsonEdit((o) => { delete o.typeDetail.owner; }), ["urgent-detail"]],
  "learning-flow-without-sop": ["sketch-to-video", jsonEdit((o) => { delete o.typeDetail; }), ["artifact-invalid"]],
  "id-prefix-wrong-for-type": ["ops-become-artifacts", jsonEdit((o) => { o.artifactId = "URG-20261211-001"; }), ["artifact-invalid"]],
  "attribution-text": ["ops-become-artifacts", (h) => h.replace('<div class="strip"', '<p>Sketch style adapted from Ian Xiaohei Illustrations (MIT)</p><div class="strip"'), ["banned-text"]],
  "tool-brand-text": ["ops-become-artifacts", (h) => h.replace('<div class="strip"', '<p>Made with Codex and ChatGPT, inspired by others. Credit: someone.</p><div class="strip"'), ["banned-text"]],
  "old-footer-back": ["ops-become-artifacts", (h) => h.replace("</main>", "</main><footer>about this page</footer>"), ["banned-text"]],
  "strip-too-tall": ["ops-become-artifacts", (h) => h.replace("</style>", ".strip{line-height:44px!important}</style>"), ["strip-too-tall"]],
  "strip-font-too-big": ["ops-become-artifacts", (h) => h.replace("</style>", ".strip{font-size:15px!important}</style>"), ["strip-font"]],
};
for (const [name, [base, fn, codes]] of Object.entries(strict)) {
  const f = join(tmp, `${name}.html`); writeFileSync(f, fn(read(base)));
  const r = run(f);
  const missing = codes.filter((c) => !r.out.includes(`[${c}]`));
  const ok = r.code === 1 && missing.length === 0;
  console.log(`bad fixture "${name}" is rejected with ${codes.join("+")}: ${ok ? "ok" : "FAIL " + (r.code === 0 ? "(passed!)" : "missing " + missing.join(","))}`);
  if (!ok) { bad++; console.log(r.out.split("\n").filter((l) => l.includes("FAIL")).join("\n")); }
}
for (const n of ["pricing-finance-deal-os", "sketch-to-video", "stop-and-flag"]) { const r = run(join(root, `examples/pages/${n}.html`)); console.log(`gold page ${n} passes: ${r.code === 0 ? "ok" : "FAIL"}`); if (r.code) { bad++; console.log(r.out); } }
// builder refuses bad artifacts
const bp = (patch) => { try { buildPage({ ...page, ...patch }); return ""; } catch (e) { return e.message; } };
for (const [label, patch, want] of [
  ["no artifact", { artifact: undefined }, "artifact is missing"],
  ["11-word nextStep", { artifact: { ...page.artifact, nextStep: "a b c d e f g h i j k" } }, "max 10"],
  ["a footer field", { footer: "credits" }, "footer"],
  ["urgent without owner/deadline", { type: "urgent", artifact: { artifactId: "URG-20261211-001", date: "2026-12-11", nextStep: "Stop now" } }, "urgent needs"],
  ["learning-flow without sopRef", { type: "learning-flow", artifact: { artifactId: "FLOW-20261211-001", date: "2026-12-11", nextStep: "Do it" } }, "sopRef"],
]) { const m = bp(patch); const ok = m.includes(want); console.log(`builder rejects ${label}: ${ok ? "ok" : "FAIL " + m.slice(0, 120)}`); if (!ok) bad++; }
// the example pages carry no banned text and have a strip: static check on the source too
const banned = /\b(?:ian|xiaohei|credits?|inspired|codex|chatgpt)\b|\bMIT\b/i;
for (const n of ["ops-become-artifacts", "pricing-finance-deal-os", "sketch-to-video", "stop-and-flag"]) { const h = read(n).replace(/<style>[\s\S]*?<\/style>/, ""); const ok = !banned.test(h) && h.includes("data-exo-strip") && !h.includes("<footer"); console.log(`example ${n} has strip, no footer, no attribution text: ${ok ? "ok" : "FAIL"}`); if (!ok) bad++; }
process.exit(bad ? 1 : 0);
