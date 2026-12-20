const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ExcelJS = require('exceljs');
const {
  parseCustomerSaleFile,
  parseReportSaleFile,
  parseSalePointFile,
  calculateDailyRow,
  calculateSummaryRow,
  exportReportToXlsx,
  REPORT_COLUMNS
} = require('../src/excel');

const fixturesDir = path.join(__dirname, 'fixtures');

test('parseCustomerSaleFile extracts the general customer row', () => {
  const parsed = parseCustomerSaleFile(path.join(fixturesDir, 'customer-sale.xls'));
  assert.deepEqual(parsed, {
    generalCustomerSales: 816,
    generalCustomerCount: 12
  });
});

test('parseReportSaleFile handles commented export columns and summary row', () => {
  const parsed = parseReportSaleFile(path.join(fixturesDir, 'report-sale.xls'));
  assert.deepEqual(parsed, {
    cashSales: 600,
    welfareCardSales: 150,
    financialCardSales: 200,
    qrScanSales: 50
  });
});

test('parseSalePointFile extracts cost, discount and profit totals', () => {
  const parsed = parseSalePointFile(path.join(fixturesDir, 'sale-point.xls'));
  assert.deepEqual(parsed, {
    costOfSales: 20,
    discount: 1,
    grossProfit: 8
  });
});

test('calculateDailyRow calculates all derived columns', () => {
  const row = calculateDailyRow({
    ddMm: '19/12',
    customerSale: { generalCustomerSales: 816, generalCustomerCount: 12.9 },
    reportSale: { cashSales: 2249, welfareCardSales: 7.8, financialCardSales: 0, qrScanSales: 271 },
    salePoint: { costOfSales: 2077, discount: 25, grossProfit: 443 },
    ppvBills: [
      {
        totalAmount: 124,
        items: [
          { productCode: 'A', qty: 1, purchasePrice: 25, lineTotal: 25 },
          { productCode: 'B', qty: 1, purchasePrice: 99, lineTotal: 99 }
        ]
      }
    ],
    productAverageCosts: new Map([['A', 24.83], ['B', 98.68]])
  });

  assert.deepEqual(row, {
    'วันที่': '19/12',
    'ยอดขายสด': 2249,
    'บัตรสวัสดิการแห่งรัฐ': 7.8,
    'สแกนจ่าย': 271,
    'บัตรสถาบันการเงิน': 0,
    'ยอดขายทั้งหมด': 2527.8,
    'แทงขาย': 124,
    'ยอดขายจริง': 2125,
    'เงินสดนำฝาก': 2125,
    'ต้นทุนขาย': 2077,
    'ต้นทุนขายหลังหักแทงขาย': 1953,
    'กำไรเบื้องต้น': 443,
    'กำไรหลังหักแทงขาย': 442.51,
    'ยอดขายลูกค้าทั่วไป': 816,
    'จำนวนลูกค้าทั่วไป': 12,
    'ส่วนลด': 25,
    'ส่วนต่าง': 0.49,
    'จำนวนลูกค้าใช้บัตรรัฐ': 7
  });
});

test('calculateDailyRow supports days without PPV bills', () => {
  const row = calculateDailyRow({
    ddMm: '20/12',
    customerSale: { generalCustomerSales: 0, generalCustomerCount: 0 },
    reportSale: { cashSales: 0, welfareCardSales: 0, financialCardSales: 0, qrScanSales: 0 },
    salePoint: { costOfSales: 0, discount: 0, grossProfit: 0 }
  });
  assert.equal(row['แทงขาย'], 0);
  assert.equal(row['ส่วนต่าง'], 0);
  assert.equal(row['กำไรหลังหักแทงขาย'], 0);
});

test('calculateSummaryRow sums numeric columns and keeps date label', () => {
  const rows = [
    { 'วันที่': '18/12', 'ยอดขายสด': 10.5, 'บัตรสวัสดิการแห่งรัฐ': 0, 'สแกนจ่าย': 0, 'บัตรสถาบันการเงิน': 0, 'ยอดขายทั้งหมด': 10.5, 'แทงขาย': 0, 'ยอดขายจริง': 10.5, 'เงินสดนำฝาก': 10.5, 'ต้นทุนขาย': 5, 'ต้นทุนขายหลังหักแทงขาย': 5, 'กำไรเบื้องต้น': 5.5, 'กำไรหลังหักแทงขาย': 5.5, 'ยอดขายลูกค้าทั่วไป': 10, 'จำนวนลูกค้าทั่วไป': 1.9, 'ส่วนลด': 0, 'ส่วนต่าง': 0, 'จำนวนลูกค้าใช้บัตรรัฐ': 0 },
    { 'วันที่': '19/12', 'ยอดขายสด': 20, 'บัตรสวัสดิการแห่งรัฐ': 0, 'สแกนจ่าย': 0, 'บัตรสถาบันการเงิน': 0, 'ยอดขายทั้งหมด': 20, 'แทงขาย': 0, 'ยอดขายจริง': 20, 'เงินสดนำฝาก': 20, 'ต้นทุนขาย': 10, 'ต้นทุนขายหลังหักแทงขาย': 10, 'กำไรเบื้องต้น': 10, 'กำไรหลังหักแทงขาย': 10, 'ยอดขายลูกค้าทั่วไป': 20, 'จำนวนลูกค้าทั่วไป': 2.4, 'ส่วนลด': 1, 'ส่วนต่าง': 0, 'จำนวนลูกค้าใช้บัตรรัฐ': 0 }
  ];
  const summary = calculateSummaryRow(rows);
  assert.equal(summary['วันที่'], 'รวม');
  assert.equal(summary['ยอดขายสด'], 30.5);
  assert.equal(summary['จำนวนลูกค้าทั่วไป'], 4);
  assert.equal(summary['ส่วนลด'], 1);
});

test('exportReportToXlsx writes columns, rows and summary row', async () => {
  const row = calculateDailyRow({
    ddMm: '19/12',
    customerSale: { generalCustomerSales: 816, generalCustomerCount: 12 },
    reportSale: { cashSales: 2249, welfareCardSales: 0, financialCardSales: 0, qrScanSales: 271 },
    salePoint: { costOfSales: 2077, discount: 25, grossProfit: 443 },
    ppvBills: [],
    productAverageCosts: new Map()
  });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sataban-export-'));
  const outputPath = path.join(tmpDir, 'report.xlsx');
  try {
    const result = await exportReportToXlsx([row], outputPath);
    assert.equal(result.outputPath, path.resolve(outputPath));
    assert.equal(result.summaryRow['วันที่'], 'รวม');
    assert.equal(result.summaryRow['ยอดขายทั้งหมด'], 2520);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(outputPath);
    const sheet = workbook.getWorksheet('Report');
    const header = sheet.getRow(1).values.slice(1);
    assert.deepEqual(header, REPORT_COLUMNS);
    const dataRow = sheet.getRow(2);
    assert.equal(dataRow.getCell(1).value, '19/12');
    assert.equal(dataRow.getCell(6).value, 2520);
    const totalRow = sheet.getRow(3);
    assert.equal(totalRow.getCell(1).value, 'รวม');
    assert.equal(totalRow.getCell(6).value, 2520);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
