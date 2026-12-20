const { URLS, PPV_CUSTOMER_NAME } = require('./constants');
const { login } = require('./login');
const { collectCustomerSale } = require('./customerSale');
const { collectReportSale } = require('./reportSale');
const { collectSalePoint } = require('./salePoint');
const { collectPpvSaleBills } = require('./saleBills');
const { getProductAverageCost, getAverageCostsForBills } = require('./productCode');

module.exports = {
  URLS,
  PPV_CUSTOMER_NAME,
  login,
  collectCustomerSale,
  collectReportSale,
  collectSalePoint,
  collectPpvSaleBills,
  getProductAverageCost,
  getAverageCostsForBills
};
