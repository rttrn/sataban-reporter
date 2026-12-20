const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const XLSX = require('xlsx');
const { run24PosWorkflow } = require('../src/services/24-pos');
const { REPORT_COLUMNS, INTEGER_COLUMNS } = require('../src/excel');

const runLive = process.env.RUN_LIVE_TESTS === '1';

test('24-POS live end-to-end workflow', {
  skip: runLive ? false : 'Set RUN_LIVE_TESTS=1 to run live tests',
  timeout: 900000
}, async () => {
  const startDate = process.env.E2E_START || '2026-12-19';
  const endDate = process.env.E2E_END || startDate;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sataban-e2e-'));
  const outputPath = path.join(tmpDir, '24-pos-report.xlsx');

  try {
    const result = await run24PosWorkflow({
      startDate,
      endDate,
      outputPath,
      headless: true,
      tempDir: path.join(tmpDir, 'temp'),
      logger: { log() {} }
    });

    assert.equal(fs.existsSync(result.outputPath), true);
    assert.ok(result.rows.length >= 1);
    assert.equal(result.rows.length, result.dates.length);

    const workbook = XLSX.readFile(result.outputPath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    assert.deepEqual(rows[0], REPORT_COLUMNS);
    assert.equal(rows.length, result.rows.length + 2);

    const dataRows = rows.slice(1, -1);
    for (const row of dataRows) {
      const [date, cash, welfare, scan, financial, total, ppv, actual, deposit, cost, costAfter, profit, profitAfter, generalSales, generalCount, discount, diff, welfareCount] = row;
      assert.match(String(date), /^\d{2}\/\d{2}$/);
      assert.equal(round2(cash + welfare + scan + financial), round2(total));
      assert.equal(round2(cash - ppv), round2(actual));
      assert.equal(round2(actual), round2(deposit));
      assert.equal(round2(cost - ppv), round2(costAfter));
      assert.equal(round2(profit - diff), round2(profitAfter));
      assert.equal(Math.floor(welfare), welfareCount);
      assert.equal(Math.trunc(generalCount), generalCount);
      assert.equal(round2(generalSales), generalSales);
      assert.equal(round2(discount), discount);
    }

    const summary = rows[rows.length - 1];
    assert.equal(summary[0], 'รวม');
    for (let i = 1; i < REPORT_COLUMNS.length; i += 1) {
      const column = REPORT_COLUMNS[i];
      const sum = dataRows.reduce((acc, row) => acc + Number(row[i] || 0), 0);
      const expected = INTEGER_COLUMNS.has(column) ? Math.trunc(sum) : round2(sum);
      assert.equal(Number(summary[i] || 0), expected);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
