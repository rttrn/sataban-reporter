const { URLS } = require('./constants');
const { selectDateRange } = require('./calendar');
const { triggerAndSaveDownload } = require('./download');

async function collectSalePoint(context, page, dateInfo, tempDir) {
  await page.goto(URLS.SALE_POINT, { waitUntil: 'networkidle', timeout: 30000 });
  await selectDateRange(page, dateInfo, dateInfo);

  const excelButton = page.locator('button', { hasText: 'excel' }).first();
  await excelButton.waitFor({ state: 'visible', timeout: 15000 });

  return triggerAndSaveDownload(
    context,
    page,
    () => excelButton.click(),
    tempDir,
    `sale-point-${dateInfo.isoDate}`
  );
}

module.exports = {
  collectSalePoint
};
