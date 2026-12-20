const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDateInput, getDateRange } = require('../src/utils/date');
const { toNumber, round2 } = require('../src/utils/number');
const { parseCliArgs } = require('../src/index');

test('parseDateInput builds Thai and ISO date information', () => {
  const date = parseDateInput('19/12/2569');
  assert.equal(date.isoDate, '2026-12-19');
  assert.equal(date.ddMm, '19/12');
  assert.equal(date.monthIndex, 11);
  assert.equal(date.buddhistYear, 2569);
});

test('getDateRange returns every day in range', () => {
  const dates = getDateRange('2026-12-18', '2026-12-20');
  assert.deepEqual(dates.map((d) => d.ddMm), ['18/12', '19/12', '20/12']);
});

test('getDateRange rejects reversed ranges', () => {
  assert.throws(() => getDateRange('2026-12-20', '2026-12-19'), /cannot be earlier/);
});

test('number helpers parse export quirks', () => {
  assert.equal(toNumber('-->0.00'), 0);
  assert.equal(toNumber('-->-'), 0);
  assert.equal(toNumber('1,234.50'), 1234.5);
  assert.equal(round2(442.514), 442.51);
});

test('parseCliArgs supports positional and flag arguments', () => {
  const positional = parseCliArgs(['2026-12-19', '2026-12-20', 'out.xlsx']);
  assert.equal(positional.startDate, '2026-12-19');
  assert.equal(positional.endDate, '2026-12-20');
  assert.equal(positional.outputPath, 'out.xlsx');

  const flags = parseCliArgs(['--start=2026-12-19', '--end=2026-12-19', '--output=out.xlsx', '--headed']);
  assert.equal(flags.startDate, '2026-12-19');
  assert.equal(flags.endDate, '2026-12-19');
  assert.equal(flags.outputPath, 'out.xlsx');
  assert.equal(flags.headless, false);
});
