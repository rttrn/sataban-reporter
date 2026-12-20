const { readSheetRows } = require('./reader');
const { toNumber } = require('../utils/number');

function normalizeCell(cell) {
  return String(cell ?? '').replace(/\s+/g, ' ').trim();
}

function findColumnIndex(headerRows, headerText) {
  for (const row of headerRows) {
    const idx = row.findIndex((cell) => normalizeCell(cell) === headerText);
    if (idx !== -1) {
      return idx;
    }
  }
  return -1;
}

function getSummaryRow(rows) {
  if (!rows.length) {
    return null;
  }
  const lastRow = rows[rows.length - 1];
  if (normalizeCell(lastRow[0]) === 'รวม') {
    return lastRow;
  }
  const totalRow = [...rows].reverse().find((row) => normalizeCell(row[0]) === 'รวม');
  return totalRow || null;
}

function parseCustomerSaleFile(filePath) {
  const rows = readSheetRows(filePath);
  if (rows.length === 0) {
    return { generalCustomerSales: 0, generalCustomerCount: 0 };
  }

  const headerIdx = rows.findIndex((row) => row.some((c) => normalizeCell(c) === 'ลูกค้า'));
  const headerRow = headerIdx >= 0 ? [rows[headerIdx]] : [rows[0]];
  const codeCol = findColumnIndex(headerRow, 'รหัส');
  const nameCol = findColumnIndex(headerRow, 'ลูกค้า');
  const countCol = findColumnIndex(headerRow, 'จำนวนบิลรวม');
  const totalCol = findColumnIndex(headerRow, 'ยอดซื้อรวม');

  const dataRows = rows.slice(headerIdx >= 0 ? headerIdx + 1 : 1);
  const generalRow = dataRows.find((row) => {
    const code = codeCol >= 0 ? normalizeCell(row[codeCol]) : '';
    const name = nameCol >= 0 ? normalizeCell(row[nameCol]) : '';
    return code === '000' || code === '0' || name === 'ทั่วไป';
  });

  if (!generalRow) {
    return { generalCustomerSales: 0, generalCustomerCount: 0 };
  }

  return {
    generalCustomerSales: toNumber(totalCol >= 0 ? generalRow[totalCol] : 0),
    generalCustomerCount: toNumber(countCol >= 0 ? generalRow[countCol] : 0)
  };
}

function parseReportSaleFile(filePath) {
  const rows = readSheetRows(filePath);
  const headerRows = rows.slice(0, 3);
  const cashCol = findColumnIndex(headerRows, 'เงินสด');
  const welfareCol = findColumnIndex(headerRows, 'บัตรสวัสดิการแห่งรัฐ');
  const communityCardCol = findColumnIndex(headerRows, 'สถาบันการเงินชุมชน');
  const qrScanCol = findColumnIndex(headerRows, 'สแกนจ่าย');

  if (cashCol === -1 || welfareCol === -1 || communityCardCol === -1 || qrScanCol === -1) {
    throw new Error(`Missing expected columns in Report Sale file: ${filePath}`);
  }

  const summaryRow = getSummaryRow(rows);
  if (!summaryRow) {
    return {
      cashSales: 0,
      welfareCardSales: 0,
      financialCardSales: 0,
      qrScanSales: 0
    };
  }

  return {
    cashSales: toNumber(summaryRow[cashCol]),
    welfareCardSales: toNumber(summaryRow[welfareCol]),
    financialCardSales: toNumber(summaryRow[communityCardCol]),
    qrScanSales: toNumber(summaryRow[qrScanCol])
  };
}

function parseSalePointFile(filePath) {
  const rows = readSheetRows(filePath);
  const headerRows = rows.slice(0, 2);
  const costCol = findColumnIndex(headerRows, 'ยอดรวมต้นทุน');
  const discountCol = findColumnIndex(headerRows, 'ส่วนลดรวม');
  const profitCol = findColumnIndex(headerRows, 'กำไร');

  if (costCol === -1 || discountCol === -1 || profitCol === -1) {
    throw new Error(`Missing expected columns in Sale Point file: ${filePath}`);
  }

  const summaryRow = getSummaryRow(rows);
  if (!summaryRow) {
    return {
      costOfSales: 0,
      discount: 0,
      grossProfit: 0
    };
  }

  return {
    costOfSales: toNumber(summaryRow[costCol]),
    discount: toNumber(summaryRow[discountCol]),
    grossProfit: toNumber(summaryRow[profitCol])
  };
}

module.exports = {
  parseCustomerSaleFile,
  parseReportSaleFile,
  parseSalePointFile
};
