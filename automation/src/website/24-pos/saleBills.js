const { URLS, PPV_CUSTOMER_NAME } = require('./constants');
const { selectDateRange } = require('./calendar');
const { toNumber } = require('../../utils/number');

function extractBillDdMm(rawTimestamp) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(rawTimestamp || '').trim());
  if (!match) {
    return null;
  }
  return `${match[3]}/${match[2]}`;
}

async function extractCurrentTableBills(page, customerName) {
  return page.evaluate((targetCustomer) => {
    const table = document.getElementById('Tbl');
    if (!table) {
      return [];
    }
    const results = [];
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    for (const tr of rows) {
      const tds = Array.from(tr.querySelectorAll('td'));
      if (tds.length < 7) {
        continue;
      }
      const customer = tds[4].innerText.replace(/\s+/g, ' ').trim();
      if (!customer.includes(targetCustomer)) {
        continue;
      }
      const viewAnchor =
        tr.querySelector('a[title="ดูข้อมูล"]') ||
        tr.querySelector('a[data-original-title="ดูข้อมูล"]') ||
        tr.querySelector('a[href*="unset_before_view"]');
      results.push({
        timestamp: tds[1].innerText.replace(/\s+/g, ' ').trim(),
        billType: tds[2].innerText.replace(/\s+/g, ' ').trim(),
        documentNo: tds[3].innerText.replace(/\s+/g, ' ').trim(),
        customer,
        totalAmountText: tds[6].innerText.replace(/\s+/g, ' ').trim(),
        viewHref: viewAnchor ? viewAnchor.getAttribute('href') : null
      });
    }
    return results;
  }, customerName);
}

async function extractBillItems(page, viewHref) {
  await page.goto(viewHref, { waitUntil: 'networkidle', timeout: 30000 });
  await page.locator('#myTable').waitFor({ state: 'visible', timeout: 15000 });

  const rawItems = await page.evaluate(() => {
    const table = document.getElementById('myTable');
    if (!table) {
      return [];
    }
    const items = [];
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    for (const tr of rows) {
      const idInput = tr.querySelector('input[name^="id"]');
      const qtyInput = tr.querySelector('input[name^="qty"]');
      const costInput = tr.querySelector('input[name^="cost"]');
      const disbahtInput = tr.querySelector('input[name^="disbaht"]');
      const totalInput = tr.querySelector('input[name^="total"]');
      if (!idInput || !qtyInput || !costInput || !totalInput) {
        continue;
      }
      const descCell = tr.querySelector('td:nth-child(2)');
      const balanceSpan = descCell ? descCell.querySelector('span[id^="balance"]') : null;
      let productCode = '';
      const balanceNext = balanceSpan ? balanceSpan.nextSibling : null;
      if (balanceNext) {
        productCode = String(balanceNext.textContent || '').trim();
      }
      if (!productCode && descCell) {
        const text = descCell.innerText.replace(/\s+/g, ' ').trim();
        const m = /\]\s*([^\s]+)/.exec(text);
        productCode = m ? m[1] : '';
      }
      const nameSpan = descCell ? descCell.querySelector('span[id^="product_name"]') : null;
      items.push({
        productId: idInput.value.trim(),
        productCode,
        productName: nameSpan ? nameSpan.innerText.replace(/\s+/g, ' ').trim() : '',
        qtyText: qtyInput.value,
        purchasePriceText: costInput.value,
        discountText: disbahtInput ? disbahtInput.value : '0',
        lineTotalText: totalInput.value
      });
    }
    return items;
  });

  return rawItems.map((item) => ({
    productId: item.productId,
    productCode: item.productCode,
    productName: item.productName,
    qty: toNumber(item.qtyText),
    purchasePrice: toNumber(item.purchasePriceText),
    discount: toNumber(item.discountText),
    lineTotal: toNumber(item.lineTotalText)
  }));
}

async function collectPpvSaleBills(page, startDateInfo, endDateInfo = startDateInfo) {
  await page.goto(URLS.SALE_BILL, { waitUntil: 'networkidle', timeout: 30000 });
  await selectDateRange(page, startDateInfo, endDateInfo);

  const filterButton = page.locator('form[action*="sale_bill"] button[type="submit"]');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }),
    filterButton.click()
  ]);

  await page.locator('#Tbl').waitFor({ state: 'visible', timeout: 15000 });

  const infoTextBefore = await page.locator('#Tbl_info').innerText().catch(() => '');
  const totalMatch = /of ([\d,]+) entries/.exec(infoTextBefore);
  const totalEntries = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : 0;

  const lengthSelect = page.locator('select[name="Tbl_length"]');
  if ((await lengthSelect.count()) > 0) {
    const options = await lengthSelect.locator('option').evaluateAll((els) => els.map((o) => o.value));
    const maxOption = options.includes('-1') ? '-1' : options[options.length - 1];
    if (maxOption) {
      await lengthSelect.selectOption(maxOption);
      if (totalEntries > 0) {
        const expectedRows = maxOption === '-1' ? totalEntries : Math.min(totalEntries, Number(maxOption));
        await page.waitForFunction((expected) => {
          const rows = Array.from(document.querySelectorAll('#Tbl tbody tr'));
          if (rows.some((tr) => /No data available/i.test(tr.innerText))) {
            return true;
          }
          return rows.length === expected;
        }, expectedRows, { timeout: 5000 }).catch(() => null);
      }
    }
  }

  const searchInput = page.locator('#Tbl_filter input[type="search"]');
  if ((await searchInput.count()) > 0) {
    const infoBeforeSearch = await page.locator('#Tbl_info').innerText().catch(() => '');
    await searchInput.fill(PPV_CUSTOMER_NAME);
    await page.waitForFunction(
      ({ prevInfo, targetName }) => {
        const rows = Array.from(document.querySelectorAll('#Tbl tbody tr'));
        if (rows.some((tr) => /No data available/i.test(tr.innerText))) {
          return true;
        }
        const info = document.getElementById('Tbl_info');
        if (!info) {
          return true;
        }
        if (info.innerText.includes('filtered') || info.innerText !== prevInfo) {
          return true;
        }
        return rows.length > 0 && rows.every((tr) => tr.innerText.includes(targetName));
      },
      { prevInfo: infoBeforeSearch, targetName: PPV_CUSTOMER_NAME },
      { timeout: 5000 }
    ).catch(() => null);
  }

  const matchedBills = [];
  while (true) {
    const pageBills = await extractCurrentTableBills(page, PPV_CUSTOMER_NAME);
    matchedBills.push(...pageBills);

    const nextBtn = page.locator('#Tbl_next');
    if ((await nextBtn.count()) === 0) {
      break;
    }
    const nextClass = (await nextBtn.getAttribute('class')) || '';
    if (nextClass.includes('disabled')) {
      break;
    }
    const infoBeforeNext = await page.locator('#Tbl_info').innerText().catch(() => '');
    await nextBtn.locator('a').click();
    await page.waitForFunction((prevInfo) => {
      const info = document.getElementById('Tbl_info');
      return !info || info.innerText !== prevInfo;
    }, infoBeforeNext, { timeout: 5000 }).catch(() => null);
  }

  const bills = [];
  for (const bill of matchedBills) {
    if (!bill.viewHref) {
      throw new Error(`Missing view detail link for Sale Bill ${bill.documentNo}`);
    }
    const items = await extractBillItems(page, bill.viewHref);
    const totalAmount = items.length > 0
      ? items.reduce((sum, item) => sum + item.lineTotal, 0)
      : toNumber(bill.totalAmountText);

    bills.push({
      timestamp: bill.timestamp,
      ddMm: extractBillDdMm(bill.timestamp) || startDateInfo.ddMm,
      documentNo: bill.documentNo,
      customer: bill.customer,
      totalAmount,
      items
    });
  }

  return bills;
}

module.exports = {
  collectPpvSaleBills
};
