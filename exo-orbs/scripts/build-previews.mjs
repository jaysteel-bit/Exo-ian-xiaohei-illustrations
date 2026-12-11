#!/usr/bin/env node
// Renders PNGs: characters/svg/<id>.png and characters/character-sheet.png (needs playwright-core + Chrome; see lib/browser.mjs)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./lib/browser.mjs";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roster = JSON.parse(readFileSync(join(root, "characters/roster.json"), "utf8")).characters;
const { browser, page } = await launch({ width: 360, height: 504 });
for (const c of roster) {
  await page.goto("file://" + join(root, `characters/svg/${c.id}.svg`));
  await page.setViewportSize({ width: 360, height: 504 });
  await page.screenshot({ path: join(root, `characters/svg/${c.id}.png`) });
}
await page.setViewportSize({ width: 1600, height: 900 });
await page.goto("file://" + join(root, "characters/character-sheet.html"));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, "characters/character-sheet.png") });
await browser.close();
console.log(`rendered ${roster.length} character PNGs + character-sheet.png`);
