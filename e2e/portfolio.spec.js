import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('.audit/screenshots');
const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test.beforeAll(() => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
});

test('no console errors, failed requests, broken images, or missing PDF', async ({
  page,
  request,
}) => {
  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('requestfailed', (req) => {
    failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.url()} (HTTP ${res.status()})`);
    }
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // Trigger scroll reveals through the full document so lazy images load & animations settle
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= totalHeight; y += 600) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(180);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(450);

  // Check all images loaded cleanly
  const imgReport = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).map((img) => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      alt: img.getAttribute('alt'),
    }))
  );
  for (const img of imgReport) {
    expect(img.complete, `Image did not finish loading: ${img.src}`).toBe(true);
    expect(img.naturalWidth, `Broken image width: ${img.src}`).toBeGreaterThan(0);
    expect(img.alt, `Missing alt attribute: ${img.src}`).toBeTruthy();
  }

  // Verify static SEO & resume endpoints return 200
  for (const route of [
    '/Bala-Prasanna-Mohan-Resume.pdf',
    '/robots.txt',
    '/sitemap.xml',
    '/favicon.svg',
    '/og-preview.svg',
  ]) {
    const res = await request.get(route);
    expect(res.status(), `${route} should return 200`).toBe(200);
  }

  // Confirm exact section order & single h1
  const sectionIds = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main > section')).map((s) => s.id)
  );
  expect(sectionIds).toEqual([
    'hero',
    'about',
    'skills',
    'experience',
    'projects',
    'achievements',
    'certifications',
    'faq',
    'contact',
  ]);
  expect(await page.locator('h1').count()).toBe(1);

  expect(consoleErrors, 'Console errors found').toEqual([]);
  expect(failedRequests, 'Failed network requests found').toEqual([]);
});

test('captures full desktop and section screenshots plus mobile/tablet views', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // Scroll through once to reveal all GSAP ScrollTriggers cleanly
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= totalHeight; y += 500) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(160);
  }
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // Full desktop page screenshot
  await page.screenshot({
    path: path.join(OUT_DIR, 'desktop-1440-full.png'),
    fullPage: true,
  });

  // Band-by-band desktop captures for crisp inspection against reference screenshots
  for (const id of [
    'hero',
    'about',
    'skills',
    'experience',
    'projects',
    'achievements',
    'certifications',
    'faq',
    'contact',
  ]) {
    const loc = page.locator(`#${id}`);
    await loc.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await loc.screenshot({ path: path.join(OUT_DIR, `section-${id}.png`) });
  }

  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await footer.screenshot({ path: path.join(OUT_DIR, 'section-footer.png') });

  // Tablet capture
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(OUT_DIR, 'tablet-768-top.png'),
    fullPage: false,
  });

  // Mobile capture + open drawer
  await page.setViewportSize({ width: 375, height: 812 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(OUT_DIR, 'mobile-375-top.png'),
    fullPage: false,
  });
  await page.getByRole('button', { name: /open navigation menu/i }).click();
  await page.waitForTimeout(200);
  await page.screenshot({
    path: path.join(OUT_DIR, 'mobile-375-menu-open.png'),
    fullPage: false,
  });
  await page.keyboard.press('Escape');
});

test('zero horizontal overflow across all required viewports (320px to 1920px)', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  for (const vp of VIEWPORTS) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      overflow.scrollWidth,
      `Horizontal overflow at ${vp.width}x${vp.height}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
    ).toBeLessThanOrEqual(overflow.innerWidth + 1);
  }
});

test('interactive FAQ, Contact form validation/submit, and reduced motion checks', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });

  // Under reduced motion, hero heading must already be opacity 1
  const h1Opacity = await page
    .locator('h1')
    .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  expect(h1Opacity).toBe(1);

  // FAQ toggle
  const trigger = page.getByRole('button', {
    name: /what technologies do you specialize in/i,
  });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');

  // Contact form inline validation + valid submit
  const form = page.getByRole('form', { name: /contact form/i });
  await form.scrollIntoViewIfNeeded();
  await form.getByRole('button', { name: /^submit$/i }).click();
  await expect(form.getByText(/please enter your name/i)).toBeVisible();

  await form.getByLabel(/your name/i).fill('Priya Nair');
  await form.getByLabel(/^email/i).fill('priya@example.com');
  await form
    .getByLabel(/subject or project type/i)
    .selectOption('Full-Time Role');
  await form
    .getByLabel(/your message/i)
    .fill('We would love to discuss a Full Stack Web Developer role.');
  await form.getByRole('button', { name: /^submit$/i }).click();
  await expect(
    form.getByText(/not connected to a live mail service yet/i)
  ).toBeVisible();

  await ctx.close();
});

test('sticky navbar stays pinned and scroll spy highlights each active section', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const header = page.locator('header.site-header');
  const nav = page.getByRole('navigation', { name: /primary navigation/i });

  const checks = [
    { id: 'hero', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'faq', label: 'FAQ' },
  ];

  for (const item of checks) {
    await page.evaluate((sectionId) => {
      if (sectionId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        const el = document.getElementById(sectionId);
        const top = el.getBoundingClientRect().top + window.scrollY - 120;
        window.scrollTo({ top, behavior: 'instant' });
      }
    }, item.id);
    await page.waitForTimeout(250);

    // Sticky navbar must stay pinned at top of viewport
    const box = await header.boundingBox();
    expect(box.y, `Header should stay sticky at ${item.id}`).toBeCloseTo(0, 0);

    // Exactly one nav link should be active, matching the current section
    const activeLinks = nav.locator('a[aria-current="location"]');
    await expect(activeLinks).toHaveCount(1);
    await expect(activeLinks).toHaveText(item.label);

    if (item.id === 'projects') {
      await page.screenshot({
        path: path.join(OUT_DIR, 'sticky-nav-over-projects.png'),
        fullPage: false,
      });
    }
  }

  // Test intermediate section (Achievements) keeps Projects active
  await page.evaluate(() => {
    const el = document.getElementById('achievements');
    const top = el.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top, behavior: 'instant' });
  });
  await page.waitForTimeout(250);
  await expect(nav.locator('a[aria-current="location"]')).toHaveText('Projects');

  // Test Contact clears primary nav active links
  await page.evaluate(() => {
    const el = document.getElementById('contact');
    const top = el.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top, behavior: 'instant' });
  });
  await page.waitForTimeout(250);
  await expect(nav.locator('a[aria-current="location"]')).toHaveCount(0);

  // Test clicking every nav link updates active state immediately
  for (const item of checks) {
    await nav.getByRole('link', { name: item.label, exact: true }).click();
    await page.waitForTimeout(150);
    await expect(nav.locator('a[aria-current="location"]')).toHaveText(item.label);
  }
});
