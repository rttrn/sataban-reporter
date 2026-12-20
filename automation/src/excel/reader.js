const fs = require('fs');
const XLSX = require('xlsx');

function isHtmlBuffer(buffer) {
  const head = buffer.slice(0, 512).toString('utf8').trimStart();
  return /^<(!doctype|html|table|link|h[1-6]|meta|div|style)/i.test(head) || /<table[\s>]/i.test(head);
}

function readSheetRows(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Spreadsheet file not found: ${filePath}`);
  }
  const buffer = fs.readFileSync(filePath);
  if (buffer.length === 0) {
    throw new Error(`Spreadsheet file is empty: ${filePath}`);
  }

  let workbook;
  if (isHtmlBuffer(buffer)) {
    const cleanedHtml = buffer.toString('utf8').replace(/<!--[\s\S]*?-->/g, '');
    workbook = XLSX.read(cleanedHtml, { type: 'string' });
  } else {
    workbook = XLSX.read(buffer, { type: 'buffer' });
  }

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error(`No sheets found in file: ${filePath}`);
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  return rows.filter((row) => Array.isArray(row) && row.some((cell) => String(cell).trim() !== ''));
}

module.exports = {
  readSheetRows
};
