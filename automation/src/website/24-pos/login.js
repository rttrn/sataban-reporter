const { URLS } = require('./constants');

async function login(page, credentials) {
  if (!credentials?.Username || !credentials?.Password) {
    throw new Error('24-POS credentials are missing');
  }

  await page.goto(URLS.LOGIN, { waitUntil: 'domcontentloaded', timeout: 30000 });

  const usernameInput = page.locator('input[name="username"]');
  const passwordInput = page.locator('input[name="password"]');
  const submitButton = page.locator('button[type="submit"]');

  await usernameInput.waitFor({ state: 'visible', timeout: 15000 });
  await passwordInput.waitFor({ state: 'visible', timeout: 15000 });

  await usernameInput.fill(credentials.Username);
  await passwordInput.fill(credentials.Password);
  await submitButton.click();

  await Promise.race([
    page.waitForURL((url) => !url.href.includes('/login'), { timeout: 15000 }),
    page.locator('.alert-danger').waitFor({ state: 'visible', timeout: 15000 })
  ]).catch(() => null);

  if (page.url().includes('/login')) {
    const alerts = await page.locator('.alert').allInnerTexts().catch(() => []);
    const reason = alerts.map((a) => a.trim()).filter(Boolean).join('; ') || 'Still on login page';
    throw new Error(`24-POS login failed: ${reason}`);
  }

  await page.waitForLoadState('domcontentloaded');
}

module.exports = {
  login
};
