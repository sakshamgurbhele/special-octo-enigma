// Run with: node test.js (requires Playwright and Chromium)
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    assert.equal(await page.title(), 'Test page');

    const greeting = page.locator('#greeting');
    const submit = async (name) => {
      await page.getByLabel('Name').fill(name);
      await page.getByRole('button', { name: 'Say hello' }).click();
      return greeting.textContent();
    };
    assert.equal(await submit(''), '');
    assert.equal(await submit('   '), 'Please enter a name.');
    assert.equal(await submit('<b>Sam</b>'), 'Hello, <b>Sam</b>! The page works.');
    assert.equal(await submit('Sam'), 'Hello, Sam! The page works.');

    await page.getByRole('button', { name: 'Clear' }).click();
    assert.equal(await page.getByLabel('Name').inputValue(), '');
    assert.equal(await greeting.textContent(), '');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'name');

    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    assert.equal(overflows, false, 'page scrolls sideways on a phone');
    assert.deepEqual(errors, []);
    await submit('Sam');
    if (process.env.SCREENSHOT) await page.screenshot({ path: process.env.SCREENSHOT });
    console.log('All checks passed');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
