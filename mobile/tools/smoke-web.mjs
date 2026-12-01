// Smoke test of the web build at iPhone 14 size. Build first:  npx expo export --platform web
// Then:  node tools/smoke-web.mjs [screenshot-dir]
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const OUT = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.ttf': 'font/ttf', '.json': 'application/json', '.ico': 'image/x-icon' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(dist, path);
  let body;
  try { body = await readFile(file); } catch { file = join(dist, 'index.html'); body = await readFile(file); } // SPA fallback
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(body);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };
const shot = async n => OUT && page.screenshot({ path: `${OUT}/${n}.png` });
const text = () => page.evaluate(() => document.body.innerText);
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth);

// stale saved order (removed item + removed extra) must load cleanly
await page.goto(BASE + '/');
await page.evaluate(() => localStorage.setItem('f52-order', JSON.stringify({ version: 1, state: { lines: [
  { key: 'full|x-bacon,x-gone', id: 'full', extras: ['x-bacon', 'x-gone'], qty: 1, t: 1 },
  { key: 'gone', id: 'not-on-menu', extras: [], qty: 3, t: 2 },
] } })));
await page.reload();
await page.getByText('See the menu').waitFor({ timeout: 20000 });
await page.waitForTimeout(800);
ok('home renders the film hero with a time-of-day greeting', /Good (morning|afternoon|evening)./.test(await text()) && (await text()).includes('character.') && (await page.$('video')) !== null);
ok('home has no search bar', !(await text()).includes('Search coffee'));
ok('stale order cleaned (badge shows 1)', /Order, 1 items/.test(await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('|'))));
ok('home: no sideways scroll', (await overflow()) <= 390, 'scrollWidth=' + await overflow());
await shot('home');
await page.evaluate(() => localStorage.removeItem('f52-order'));

// menu: ADD becomes a stepper and updates the tab badge
await page.goto(BASE + '/menu');
await page.getByText('Breakfast is served all day').waitFor();
await page.getByRole('button', { name: 'Add Espresso' }).click();
await page.waitForTimeout(400);
ok('ADD turns into a stepper', await page.getByRole('button', { name: 'One more Espresso' }).isVisible());
await page.getByRole('button', { name: 'One more Espresso' }).click();
await page.waitForTimeout(300);
ok('toast confirms the add', (await text()).includes('Espresso added'));
ok('menu: no sideways scroll', (await overflow()) <= 390);
await page.getByLabel('Search the menu').fill('latte');
await page.waitForTimeout(300);
const t1 = await text();
ok('search filters the list', t1.includes('Iced latte') && !t1.includes('Pain au chocolat'));
await page.getByLabel('Search the menu').fill('');
await page.waitForTimeout(300);
await shot('menu');

// item sheet with extras
await page.goto(BASE + '/item/full');
await page.getByText('Add to your plate').waitFor();
await page.getByRole('checkbox', { name: /Bacon/ }).click();
await page.waitForTimeout(200);
ok('extras update the total (£11.95)', (await text()).includes('£11.95'));
await shot('sheet');
await page.getByRole('button', { name: /Add 1 to order/ }).click();
await page.waitForTimeout(800);
ok('sheet closes after adding', !(await text()).includes('Add to your plate'));

// order screen
await page.goto(BASE + '/order');
await page.getByText('Show this screen at the counter.').waitFor();
const t2 = await text();
ok('order lists the full breakfast with bacon', t2.includes('Full Fifty-Two') && t2.includes('With bacon'));
ok('order lists 2 espressos', t2.includes('Espresso') && t2.includes('£5.00'));
ok('order says it takes no payment', t2.includes("doesn't take payment"));
await shot('order');

// find us
await page.goto(BASE + '/visit');
await page.getByText('Opening hours').waitFor();
ok('find us shows hours and today', (await text()).includes('Today'));
ok('visit: no sideways scroll', (await overflow()) <= 390);
await shot('visit');

// unknown item id falls back to home
await page.goto(BASE + '/item/nope');
await page.waitForTimeout(1500);
ok('unknown item falls back to Home', (await text()).includes('See the menu'));

// 3D story
await page.goto(BASE + '/story');
await page.getByText('It starts with the bean.').waitFor({ timeout: 20000 });
await page.waitForFunction(() => !document.body.innerText.includes('Warming up the machine'), null, { timeout: 60000 }).catch(() => {});
ok('3D story loads', !(await text()).includes('Warming up the machine') && (await page.$('canvas')) !== null, page.url() + ' :: ' + (await text()).slice(0, 120).replace(/\n/g, ' | ') + ' :: ' + errors.join(' | ').slice(0, 300));
await page.evaluate(() => {
  const s = document.querySelector('[aria-label="From bean to cup. Scroll to play the story."]');
  s.scrollTop = (s.scrollHeight - s.clientHeight) * 0.7;
});
await page.waitForTimeout(3000);
await shot('story');
await page.evaluate(() => {
  const s = document.querySelector('[aria-label="From bean to cup. Scroll to play the story."]');
  s.scrollTop = s.scrollHeight;
});
await page.waitForTimeout(2500);
ok('story ends on the order call to action', await page.getByRole('button', { name: 'Order a flat white' }).isVisible());
await shot('story-end');

ok('no JS errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
server.close();
process.exit(fails ? 1 : 0);
