/**
 * ビルドした物をヘッドレスブラウザで動かして撮る。
 * 使い方: npm run build && node tools/shot.mjs [台本の名前…]  → tools/out/<名前>.png
 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { SCRIPTS } from './shots.mjs';

const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SCRIPTS);
const unknown = names.filter((name) => !SCRIPTS[name]);
if (unknown.length > 0) {
  console.error(`台本の名前を指定してください: ${Object.keys(SCRIPTS).join(' ')}`);
  process.exit(1);
}

const out = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(out, { recursive: true });
const server = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = `${server.resolvedUrls.local[0]}?debug`;
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
let failed = false;

async function run(name) {
  const { width = 390, height = 844, live = false, broken = false, before, play } = SCRIPTS[name];
  const page = await browser.newPage({ viewport: { width, height } });
  const complain = (text) => {
    failed = true;
    console.error(`${name}: ${text}`);
  };
  page.on('pageerror', (error) => complain(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !broken) complain(message.text());
  });
  const began = Date.now();
  const shoot = async (label = '') => {
    await page.screenshot({ path: `${out}${name}${label && `-${label}`}.png`, timeout: 10_000 });
    console.log(`${name} ${label}: ${((Date.now() - began) / 1000).toFixed(1)} 秒`);
  };
  try {
    await before?.(page);
    await page.goto(url, { waitUntil: broken ? 'domcontentloaded' : 'load' });
    if (!broken) await page.waitForFunction(() => window.game, null, { timeout: 15_000 });
    if (!live && !broken) await page.evaluate(() => window.game.hold(true));
    await play(page, shoot, complain);
  } catch (error) {
    complain(error.message);
  }
  await page.close();
}

try {
  // このサーバーは 2 コアで、多いと描画が遅れて時間切れになる
  const waiting = [...names];
  const work = async () => {
    for (let name = waiting.shift(); name; name = waiting.shift()) await run(name);
  };
  await Promise.all([work(), work()]);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
