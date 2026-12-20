const { round2 } = require('../utils/number');

const REPORT_COLUMNS = [
  'วันที่',
  'ยอดขายสด',
  'บัตรสวัสดิการแห่งรัฐ',
  'สแกนจ่าย',
  'บัตรสถาบันการเงิน',
  'ยอดขายทั้งหมด',
  'แทงขาย',
  'ยอดขายจริง',
  'เงินสดนำฝาก',
  'ต้นทุนขาย',
  'ต้นทุนขายหลังหักแทงขาย',
  'กำไรเบื้องต้น',
  'กำไรหลังหักแทงขาย',
  'ยอดขายลูกค้าทั่วไป',
  'จำนวนลูกค้าทั่วไป',
  'ส่วนลด',
  'ส่วนต่าง',
  'จำนวนลูกค้าใช้บัตรรัฐ'
];

const INTEGER_COLUMNS = new Set([
  'จำนวนลูกค้าทั่วไป',
  'จำนวนลูกค้าใช้บัตรรัฐ'
]);

function calculatePpvTotals(ppvBills = [], productAverageCosts = new Map()) {
  let totalPurchaseAmount = 0;
  let totalPriceDiff = 0;

  for (const bill of ppvBills) {
    const items = bill.items || [];
    if (items.length === 0) {
      totalPurchaseAmount += Number(bill.totalAmount || 0);
      continue;
    }

    for (const item of items) {
      const lineTotal = Number(item.lineTotal || 0);
      const qty = Number(item.qty || 0);
      totalPurchaseAmount += lineTotal;

      const avgCost = productAverageCosts.get(item.productCode);
      if (typeof avgCost === 'number') {
        totalPriceDiff += lineTotal - avgCost * qty;
      } else {
        throw new Error(`Missing average cost price for product code: ${item.productCode}`);
      }
    }
  }

  return {
    totalPurchaseAmount: round2(totalPurchaseAmount),
    totalPriceDiff: round2(totalPriceDiff)
  };
}

function calculateDailyRow({
  ddMm,
  customerSale,
  reportSale,
  salePoint,
  ppvBills = [],
  productAverageCosts = new Map()
}) {
  const cashSales = round2(reportSale.cashSales);
  const welfareCardSales = round2(reportSale.welfareCardSales);
  const qrScanSales = round2(reportSale.qrScanSales);
  const financialCardSales = round2(reportSale.financialCardSales);
  const totalSales = round2(cashSales + welfareCardSales + qrScanSales + financialCardSales);

  const { totalPurchaseAmount, totalPriceDiff } = calculatePpvTotals(ppvBills, productAverageCosts);
  const ppvTotal = totalPurchaseAmount;
  const actualCashSales = round2(cashSales - ppvTotal);
  const cashDeposit = actualCashSales;

  const costOfSales = round2(salePoint.costOfSales);
  const costAfterPpv = round2(costOfSales - ppvTotal);
  const grossProfit = round2(salePoint.grossProfit);
  const profitAfterPpv = round2(grossProfit - totalPriceDiff);

  const generalCustomerSales = round2(customerSale.generalCustomerSales);
  const generalCustomerCount = Math.trunc(customerSale.generalCustomerCount);
  const discount = round2(salePoint.discount);
  const priceDiff = totalPriceDiff;
  const welfareCardCustomerCount = Math.ceil(welfareCardSales / 300);

  return {
    'วันที่': ddMm,
    'ยอดขายสด': cashSales,
    'บัตรสวัสดิการแห่งรัฐ': welfareCardSales,
    'สแกนจ่าย': qrScanSales,
    'บัตรสถาบันการเงิน': financialCardSales,
    'ยอดขายทั้งหมด': totalSales,
    'แทงขาย': ppvTotal,
    'ยอดขายจริง': actualCashSales,
    'เงินสดนำฝาก': cashDeposit,
    'ต้นทุนขาย': costOfSales,
    'ต้นทุนขายหลังหักแทงขาย': costAfterPpv,
    'กำไรเบื้องต้น': grossProfit,
    'กำไรหลังหักแทงขาย': profitAfterPpv,
    'ยอดขายลูกค้าทั่วไป': generalCustomerSales,
    'จำนวนลูกค้าทั่วไป': generalCustomerCount,
    'ส่วนลด': discount,
    'ส่วนต่าง': priceDiff,
    'จำนวนลูกค้าใช้บัตรรัฐ': welfareCardCustomerCount
  };
}

function calculateSummaryRow(rows) {
  const summary = { 'วันที่': 'รวม' };
  for (const col of REPORT_COLUMNS) {
    if (col === 'วันที่') {
      continue;
    }
    const sum = rows.reduce((acc, row) => acc + Number(row[col] || 0), 0);
    summary[col] = INTEGER_COLUMNS.has(col) ? Math.trunc(sum) : round2(sum);
  }
  return summary;
}

module.exports = {
  REPORT_COLUMNS,
  INTEGER_COLUMNS,
  calculatePpvTotals,
  calculateDailyRow,
  calculateSummaryRow
};
