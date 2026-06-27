// shoot.mjs — render the running theme and screenshot the full page + every section.
//
// Usage:
//   node shoot.mjs                      # desktop (1440), default url, out -> design/iterations/latest/desktop
//   node shoot.mjs --mobile             # mobile (390)
//   node shoot.mjs --url=http://127.0.0.1:9292 --width=1440 --label=desktop --out=../design/iterations/03/desktop
//
// Writes: full-page.png, section-NN-<id>.png for each top-level .shopify-section, and manifest.json.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  })
);

const url = args.url || process.env.THEME_URL || 'http://127.0.0.1:9292';
const isMobile = !!args.mobile;
const width = parseInt(args.width || (isMobile ? '390' : '1440'), 10);
const label = args.label || (isMobile ? 'mobile' : 'desktop');
const outDir = path.resolve(__dirname, args.out || `../design/iterations/latest/${label}`);

fs.mkdirSync(outDir, { recursive: true });

const slug = (s) => (s || 'section').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();

async function autoScroll(page) {
  // Trigger lazy-loaded images, then return to top.
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = 400;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        y += step;
        if (y >= document.body.scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, 80);
    });
  });
  await page.waitForTimeout(800);
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width, height: isMobile ? 844 : 900 },
  deviceScaleFactor: 1,
});

console.log(`→ ${url}  (${width}px, ${label})`);
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await autoScroll(page);
await page.waitForLoadState('networkidle').catch(() => {});

await page.screenshot({ path: path.join(outDir, 'full-page.png'), fullPage: true });

// Capture every top-level Shopify section in DOM order.
const sections = await page.$$('.shopify-section');
const manifest = [];
for (let i = 0; i < sections.length; i++) {
  const el = sections[i];
  const id = (await el.getAttribute('id')) || `section-${i}`;
  const box = await el.boundingBox();
  if (!box || box.width < 2 || box.height < 2) continue; // skip empty/hidden
  const file = `section-${String(i).padStart(2, '0')}-${slug(id.replace(/^shopify-section-/, ''))}.png`;
  await el.scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(150);
  await el.screenshot({ path: path.join(outDir, file) }).catch((e) => console.warn(`  ! ${file}: ${e.message}`));
  manifest.push({ index: i, id, file, box });
  console.log(`  ✓ ${file}  (${Math.round(box.width)}×${Math.round(box.height)})`);
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({ url, width, label, sections: manifest }, null, 2));
await browser.close();
console.log(`Done → ${outDir}  (${manifest.length} sections)`);
