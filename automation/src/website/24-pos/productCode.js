const { URLS } = require('./constants');
const { toNumber } = require('../../utils/number');

async function getProductAverageCost(page, productCode, cache = new Map()) {
  const code = String(productCode || '').trim();
  if (!code) {
    throw new Error('Product code is required to look up average cost price');
  }
  if (cache.has(code)) {
    return cache.get(code);
  }

  await page.goto(URLS.PRODUCT_CODE, { waitUntil: 'networkidle', timeout: 30000 });

  const searchInput = page.locator('#table_id_filter input[type="search"]');
  await searchInput.waitFor({ state: 'visible', timeout: 15000 });

  const ajaxResponsePromise = page
    .waitForResponse(
      (res) => res.url().includes('datatable/find_product') && res.status() === 200,
      { timeout: 15000 }
    )
    .catch(() => null);

  await searchInput.fill(code);
  await ajaxResponsePromise;
  await page.waitForFunction(
    () => {
      const processing = document.getElementById('table_id_processing');
      return !processing || getComputedStyle(processing).display === 'none';
    },
    { timeout: 15000 }
  ).catch(() => null);
  await page.waitForTimeout(300);

  const selectHref = await page.evaluate((targetCode) => {
    const rows = Array.from(document.querySelectorAll('#table_id tbody tr'));
    const candidates = rows
      .map((tr) => {
        const tds = Array.from(tr.querySelectorAll('td'));
        const anchor = tr.querySelector('a[href*="pro_id="]');
        if (tds.length < 5 || !anchor) {
          return null;
        }
        return {
          proCode: tds[1].innerText.trim(),
          barcode: tds[3].innerText.trim(),
          href: anchor.getAttribute('href')
        };
      })
      .filter(Boolean);

    const exact = candidates.find(
      (c) => c.proCode === targetCode || c.barcode === targetCode
    );
    return (exact || candidates[0] || {}).href || null;
  }, code);

  if (!selectHref) {
    throw new Error(`Product not found on Product Code page for code: ${code}`);
  }

  await page.goto(selectHref, { waitUntil: 'networkidle', timeout: 30000 });

  const avgCostText = await page.evaluate(() => {
    const headers = Array.from(document.querySelectorAll('th, td, p, div, span'));
    for (const el of headers) {
      const txt = el.innerText ? el.innerText.replace(/\s+/g, ' ').trim() : '';
      if (/ราคาต้นทุน\s*\(เฉลี่ย\s*[\d,]+(?:\.\d+)?\s*\)/.test(txt)) {
        return txt;
      }
    }
    return null;
  });

  if (!avgCostText) {
    throw new Error(`Average cost price not found for product code: ${code}`);
  }

  const match = /ราคาต้นทุน\s*\(เฉลี่ย\s*([\d,]+(?:\.\d+)?)\s*\)/.exec(avgCostText);
  if (!match) {
    throw new Error(`Unable to parse average cost price from "${avgCostText}" for code: ${code}`);
  }

  const avgCost = toNumber(match[1]);
  cache.set(code, avgCost);
  return avgCost;
}

async function getAverageCostsForBills(page, bills, cache = new Map()) {
  const codes = new Set();
  for (const bill of bills) {
    for (const item of bill.items || []) {
      if (item.productCode) {
        codes.add(item.productCode);
      }
    }
  }
  for (const code of codes) {
    await getProductAverageCost(page, code, cache);
  }
  return cache;
}

module.exports = {
  getProductAverageCost,
  getAverageCostsForBills
};
