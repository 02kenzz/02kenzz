import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const url = pathToFileURL(path.resolve('wexo-default-25s.html')).href + '?render';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', msg => console.log('CONSOLE:', msg.text()));
page.on('pageerror', err => console.log('ERROR:', err.message));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.VIDEO && typeof window.seek === 'function', { timeout: 60000 });
const V = await page.evaluate(() => window.VIDEO);
console.log('VIDEO:', V);
await page.screenshot({ path: 'test-frame.jpg', type: 'jpeg', quality: 90 });
console.log('Screenshot saved');
await browser.close();
