const path = require('path');
const { chromium } = require('playwright');
const pos = require('../website/24-pos');
const excel = require('../excel');
const { loadPosConfig } = require('../utils/config');
const { getDateRange } = require('../utils/date');
const { clearDir } = require('../utils/files');

const EMPTY_REPORT_SALE = {
  cashSales: 0,
  welfareCardSales: 0,
  financialCardSales: 0,
  qrScanSales: 0
};

function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildOutputPath(dates, outputPath) {
  if (outputPath) {
    return path.resolve(outputPath);
  }
  const label = dates.length === 1
    ? dates[0].isoDate
    : `${dates[0].isoDate}_to_${dates[dates.length - 1].isoDate}`;
  return path.resolve(__dirname, '../../output', `24-pos-report-${label}.xlsx`);
}

async function run24PosWorkflow(options = {}) {
  const {
    startDate = getTodayIso(),
    endDate,
    outputPath,
    tempDir = path.resolve(__dirname, '../../temp'),
    headless = true,
    logger = console
  } = options;

  const dates = getDateRange(startDate, endDate);
  const config = loadPosConfig('24-pos');

  clearDir(tempDir);
  logger.log(`[24-pos] Starting workflow for ${dates.length} day(s): ${dates[0].isoDate}${dates.length > 1 ? ` to ${dates[dates.length - 1].isoDate}` : ''}`);

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const rows = [];
  const downloadedFiles = [];
  const productAverageCosts = new Map();

  try {
    await pos.login(page, config.Login);
    logger.log('[24-pos] Login successful');

    for (const dateInfo of dates) {
      logger.log(`[24-pos] Collecting data for ${dateInfo.isoDate}`);

      const customerFile = await pos.collectCustomerSale(context, page, dateInfo, tempDir);
      downloadedFiles.push(customerFile);

      const reportFile = await pos.collectReportSale(context, page, dateInfo, tempDir);
      if (reportFile) {
        downloadedFiles.push(reportFile);
      }

      const salePointFile = await pos.collectSalePoint(context, page, dateInfo, tempDir);
      downloadedFiles.push(salePointFile);

      const customerSale = excel.parseCustomerSaleFile(customerFile);
      const reportSale = reportFile ? excel.parseReportSaleFile(reportFile) : { ...EMPTY_REPORT_SALE };
      const salePoint = excel.parseSalePointFile(salePointFile);

      const ppvBills = await pos.collectPpvSaleBills(page, dateInfo, dateInfo);
      if (ppvBills.length > 0) {
        await pos.getAverageCostsForBills(page, ppvBills, productAverageCosts);
      }

      const dailyRow = excel.calculateDailyRow({
        ddMm: dateInfo.ddMm,
        customerSale,
        reportSale,
        salePoint,
        ppvBills,
        productAverageCosts
      });
      rows.push(dailyRow);
      logger.log(`[24-pos] Collected ${dateInfo.ddMm}: total sales ${dailyRow['ยอดขายทั้งหมด']}, PPV bills ${ppvBills.length}, PPV total ${dailyRow['แทงขาย']}`);
    }
  } finally {
    await context.close().catch(() => null);
    await browser.close().catch(() => null);
  }

  const resolvedOutputPath = buildOutputPath(dates, outputPath);
  const exportResult = await excel.exportReportToXlsx(rows, resolvedOutputPath);
  logger.log(`[24-pos] Report exported to ${exportResult.outputPath}`);

  return {
    outputPath: exportResult.outputPath,
    summaryRow: exportResult.summaryRow,
    rows,
    downloadedFiles,
    dates
  };
}

module.exports = {
  run24PosWorkflow,
  getTodayIso
};
