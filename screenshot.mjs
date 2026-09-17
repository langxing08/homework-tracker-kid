import { chromium } from '@playwright/test';

const shots = [
  { name: 'home-desktop', url: '/', w: 1280, h: 800 },
  { name: 'home-mobile', url: '/', w: 390, h: 844 },
  { name: 'app-dashboard-desktop', url: '/app', w: 1280, h: 800 },
  { name: 'app-dashboard-mobile', url: '/app', w: 390, h: 844 },
  { name: 'app-tasks-desktop', url: '/app/tasks', w: 1280, h: 800 },
  { name: 'app-tasks-new', url: '/app/tasks/new', w: 1280, h: 800 },
  { name: 'child-ipad-landscape', url: '/child/demo/tasks', w: 1180, h: 820 },
  { name: 'child-ipad-portrait', url: '/child/demo/tasks', w: 820, h: 1180 },
];

const outDir = '/root/projects/homework-tracker-for-kids/screenshots';
const browser = await chromium.launch();

for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
  await page.goto(`http://localhost:3300${s.url}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${outDir}/${s.name}.png`, fullPage: s.name.includes('home') || s.name.includes('mobile') ? false : true });
  await page.close();
}

await browser.close();
console.log('done');
