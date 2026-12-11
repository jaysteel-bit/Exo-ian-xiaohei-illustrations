import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
// Uses a system Chrome/Chromium; no browser download needed. Override with CHROME_PATH.
const CANDIDATES = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:/Program Files/Google/Chrome/Application/chrome.exe"].filter(Boolean);
export async function launch(viewport = { width: 1280, height: 800 }, extra = {}) {
  const executablePath = CANDIDATES.find((p) => existsSync(p));
  const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, ...extra });
  const page = await context.newPage();
  return { browser, page, context };
}
