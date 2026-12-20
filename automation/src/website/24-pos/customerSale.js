const { URLS } = require('./constants');
const { selectDateRange } = require('./calendar');
const { triggerAndSaveDownload } = require('./download');

async function collectCustomerSale(context, page, dateInfo, tempDir) {
  await page.goto(URLS.CUSTOMER_SALE, { waitUntil: 'networkidle', timeout: 30000 });
  await selectDateRange(page, dateInfo, dateInfo);

  const filterButton = page
    .locator('form', { hasText: 'ช่วงวันที่ : วันที่เริ่ม วันที่สิ้นสุด' })
    .locator('button[type="submit"]');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }),
    filterButton.click()
  ]);

  await page.locator('table tbody tr').first().waitFor({ state: 'attached', timeout: 15000 });

  const excelButton = page.locator('form[action*="customer_sale_point_excel"] button[type="submit"]');
  await excelButton.waitFor({ state: 'visible', timeout: 10000 });

  return triggerAndSaveDownload(
    context,
    page,
    () => excelButton.click(),
    tempDir,
    `customer-sale-${dateInfo.isoDate}`
  );
}

module.exports = {
  collectCustomerSale
};
