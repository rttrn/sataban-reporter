const { URLS } = require('./constants');
const { selectDateRange } = require('./calendar');
const { triggerAndSaveDownload } = require('./download');

async function collectReportSale(context, page, dateInfo, tempDir) {
  await page.goto(URLS.REPORT_SALE, { waitUntil: 'networkidle', timeout: 30000 });
  await selectDateRange(page, dateInfo, dateInfo);

  const reportButton = page.locator('button', { hasText: 'ออกรายงาน' }).first();
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }),
    reportButton.click()
  ]);

  const excelButton = page.locator('button', { hasText: 'excel' }).first();
  if ((await excelButton.count()) === 0) {
    const noData = await page.locator('text=ไม่มีข้อมูล').count();
    if (noData > 0) {
      return null;
    }
    throw new Error(`Report Sale export button not found for ${dateInfo.isoDate}`);
  }
  await excelButton.waitFor({ state: 'visible', timeout: 15000 });

  return triggerAndSaveDownload(
    context,
    page,
    () => excelButton.click(),
    tempDir,
    `report-sale-${dateInfo.isoDate}`
  );
}

module.exports = {
  collectReportSale
};
