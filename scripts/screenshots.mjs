/**
 * Visual QA: captures viewport screenshots while scrolling through pages at
 * desktop, tablet and mobile sizes, and reports console errors.
 *
 * Usage:  npm run build && npx astro preview   (in another terminal)
 *         node scripts/screenshots.mjs [baseUrl] [pageFilter] [viewportFilter]
 * Requires Microsoft Edge or Google Chrome installed (uses playwright-core).
 */
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://localhost:4321';
const pageFilter = process.argv[3];
const viewportFilter = process.argv[4];

const pages = ['/', '/about', '/meet-the-therapist', '/services', '/services/trauma-therapy', '/insights', '/insights/there-is-no-right-way-to-grieve', '/contact', '/a-moment-of-calm', '/404'];
const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1112 },
  mobile: { width: 390, height: 844 },
};

const outDir = 'screenshots';
await mkdir(outDir, { recursive: true });

let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}

const errors = [];

for (const [vpName, viewport] of Object.entries(viewports)) {
  if (viewportFilter && vpName !== viewportFilter) continue;
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: vpName === 'mobile' });
  for (const path of pages) {
    if (pageFilter && path !== pageFilter) continue;
    const page = await context.newPage();
    page.on('console', (msg) => msg.type() === 'error' && errors.push(`[${vpName} ${path}] ${msg.text()}`));
    page.on('pageerror', (err) => errors.push(`[${vpName} ${path}] PAGEERROR ${err.message}`));
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2600);

    const slug = path === '/' ? 'home' : path.replace(/\//g, '_').replace(/^_/, '');
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round(viewport.height * 0.85);
    const shots = Math.min(Math.ceil(total / step), 24);
    for (let i = 0; i < shots; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), i * step);
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `${outDir}/${vpName}-${slug}-${String(i).padStart(2, '0')}.png` });
    }
    await page.close();
  }
  await context.close();
}

await browser.close();
console.log(errors.length ? `Console errors:\n${errors.join('\n')}` : 'No console errors.');
