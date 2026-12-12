// Artifact strip: the one-line strip that replaces any page footer. Fields live in the page spec as `artifact`,
// render as a thin strip at the bottom of the frame, and are also emitted as <script type="application/json" id="exo-artifact">.
// One validator, used by the builder and the QA gate.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TYPES } from "./types.mjs";

const roster = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../characters/roster.json"), "utf8"));
export const ORB_IDS = roster.characters.map((c) => c.id);
export const ORB_NAMES = Object.fromEntries(roster.characters.map((c) => [c.id, c.name]));
export const NEXT_STEP_MAX_WORDS = 10;
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const DEADLINE_RE = /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/;
export const SOP_RE = /^SOP-[A-Z]{2,6}-\d{3}$/;
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
export const idRe = (type) => new RegExp(`^${TYPES[type].idPrefix}-\\d{8}-\\d{3}$`);
export const allIdRe = new RegExp(`^(${Object.values(TYPES).map((t) => t.idPrefix).join("|")})-\\d{8}-\\d{3}$`);

/** Returns a list of error strings (empty = valid). `a` is the artifact object, `type` the page type. */
export function validateArtifact(a, type) {
  const e = [];
  if (!a || typeof a !== "object") return ["artifact is missing (required: artifactId, date, nextStep, typeDetail where the type needs it)"];
  if (!TYPES[type]) return ["artifact cannot be checked: unknown type"];
  const id = a.artifactId;
  if (typeof id !== "string" || !idRe(type).test(id)) e.push(`artifactId "${id}" must look like ${TYPES[type].idPrefix}-YYYYMMDD-NNN for type ${type}`);
  if (typeof a.date !== "string" || !DATE_RE.test(a.date) || Number.isNaN(Date.parse(a.date))) e.push(`date "${a.date}" must be YYYY-MM-DD`);
  else if (typeof id === "string" && idRe(type).test(id) && id.split("-")[1] !== a.date.replaceAll("-", "")) e.push(`artifactId date part ${id.split("-")[1]} must equal date ${a.date}`);
  if (typeof a.nextStep !== "string" || !a.nextStep.trim()) e.push("nextStep is required: what the reader should do now");
  else if (words(a.nextStep) > NEXT_STEP_MAX_WORDS) e.push(`nextStep has ${words(a.nextStep)} words (max ${NEXT_STEP_MAX_WORDS})`);
  const td = a.typeDetail;
  if (type === "urgent") {
    if (!td || typeof td !== "object") e.push("urgent needs typeDetail { owner, deadline }");
    else {
      if (!ORB_IDS.includes(td.owner)) e.push(`urgent typeDetail.owner must be an orb id (${ORB_IDS.join(", ")}); got "${td.owner}"`);
      if (typeof td.deadline !== "string" || !DEADLINE_RE.test(td.deadline)) e.push(`urgent typeDetail.deadline must be YYYY-MM-DD or YYYY-MM-DD HH:MM; got "${td.deadline}"`);
    }
  } else if (type === "learning-flow") {
    if (!td || typeof td !== "object" || typeof td.sopRef !== "string" || !SOP_RE.test(td.sopRef)) e.push(`learning-flow needs typeDetail.sopRef like SOP-OPS-014; got "${td?.sopRef}"`);
  } else if (td !== undefined) {
    if (typeof td !== "object" || td === null) e.push("typeDetail must be an object");
    else {
      if (td.source !== undefined && (typeof td.source !== "string" || !td.source.trim() || words(td.source) > 8)) e.push("typeDetail.source must be a short string (<= 8 words)");
      if (td.related !== undefined && (!Array.isArray(td.related) || td.related.length > 3 || !td.related.every((r) => allIdRe.test(r)))) e.push("typeDetail.related must be up to 3 artifactIds");
    }
  }
  const allowed = new Set(["artifactId", "date", "nextStep", "typeDetail"]);
  for (const k of Object.keys(a)) if (!allowed.has(k)) e.push(`unknown artifact field "${k}"`);
  return e;
}

/** Strip segments as [label, value, cls] in display order; kept short so the strip fits one line on desktop, two on a phone. */
export function stripSegments(a, type) {
  const td = a.typeDetail || {};
  const seg = [[null, a.artifactId, "id"]];
  if (type === "urgent") {
    seg.push(["Owner", ORB_NAMES[td.owner] || td.owner, "key"], ["Due", td.deadline, "key"]);
  } else if (type === "learning-flow") seg.push([null, td.sopRef, "key"]);
  else {
    if (td.source) seg.push(["Src", td.source, ""]);
    if (td.related?.length) seg.push(["See", td.related.join(" "), ""]);
  }
  seg.push([null, a.date, "date"], ["Next", a.nextStep, "next"]);
  return seg;
}

/** The machine-readable block for the company brain and the Exa Gallery. */
export function artifactJson(page) {
  return { pageId: page.id, type: page.type, title: page.title, status: page.status, ...page.artifact };
}
