const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { REPORT_COLUMNS, INTEGER_COLUMNS, calculateSummaryRow } = require('./calculator');

async function exportReportToXlsx(rows, outputPath) {
  const resolvedPath = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Report');

  sheet.columns = REPORT_COLUMNS.map((header) => ({
    header,
    key: header,
    width: Math.max(header.length + 4, 14)
  }));

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

  for (const row of rows) {
    const added = sheet.addRow(REPORT_COLUMNS.map((col) => row[col]));
    applyRowFormatting(added);
  }

  const summaryRow = calculateSummaryRow(rows);
  const totalRow = sheet.addRow(REPORT_COLUMNS.map((col) => summaryRow[col]));
  totalRow.font = { bold: true };
  applyRowFormatting(totalRow);

  await workbook.xlsx.writeFile(resolvedPath);
  return { outputPath: resolvedPath, summaryRow };
}

function applyRowFormatting(excelRow) {
  REPORT_COLUMNS.forEach((col, index) => {
    const cell = excelRow.getCell(index + 1);
    if (col === 'วันที่') {
      cell.alignment = { horizontal: 'center' };
    } else if (INTEGER_COLUMNS.has(col)) {
      cell.numFmt = '#,##0';
      cell.alignment = { horizontal: 'right' };
    } else {
      cell.numFmt = '#,##0.00';
      cell.alignment = { horizontal: 'right' };
    }
  });
}

module.exports = {
  exportReportToXlsx
};
