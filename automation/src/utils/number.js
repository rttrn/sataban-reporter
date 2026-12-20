function toNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (value === null || value === undefined) {
    return 0;
  }
  const str = String(value).replace(/^-->/g, '').replace(/,/g, '').trim();
  if (!str || str === '-') {
    return 0;
  }
  const parsed = Number(str);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value: ${value}`);
  }
  return parsed;
}

function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = {
  toNumber,
  round2
};
