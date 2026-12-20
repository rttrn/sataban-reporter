function pad2(num) {
  return String(num).padStart(2, '0');
}

function parseDateInput(input) {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new Error('Invalid Date object');
    }
    const year = input.getFullYear();
    const month = input.getMonth() + 1;
    const day = input.getDate();
    return buildDateInfo(day, month, year);
  }

  if (typeof input !== 'string' || !input.trim()) {
    throw new Error(`Invalid date input: ${input}`);
  }

  const trimmed = input.trim();
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (match) {
    let year = Number(match[1]);
    if (year > 2400) {
      year -= 543;
    }
    return buildDateInfo(Number(match[3]), Number(match[2]), year);
  }

  match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (match) {
    let year = Number(match[3]);
    if (year > 2400) {
      year -= 543;
    }
    return buildDateInfo(Number(match[1]), Number(match[2]), year);
  }

  throw new Error(`Unsupported date format: ${input}. Expected YYYY-MM-DD or DD/MM/YYYY`);
}

function buildDateInfo(day, month, year) {
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: ${day}/${month}/${year}`);
  }

  const buddhistYear = year + 543;
  return {
    day,
    month,
    monthIndex: month - 1,
    year,
    buddhistYear,
    ddMm: `${pad2(day)}/${pad2(month)}`,
    isoDate: `${year}-${pad2(month)}-${pad2(day)}`,
    beDdMmYyyy: `${pad2(day)}/${pad2(month)}/${buddhistYear}`
  };
}

function getDateRange(startInput, endInput) {
  const start = parseDateInput(startInput);
  const end = endInput ? parseDateInput(endInput) : start;

  const startMs = Date.UTC(start.year, start.monthIndex, start.day);
  const endMs = Date.UTC(end.year, end.monthIndex, end.day);

  if (endMs < startMs) {
    throw new Error(`End date ${end.isoDate} cannot be earlier than start date ${start.isoDate}`);
  }

  const dates = [];
  for (let ms = startMs; ms <= endMs; ms += 86400000) {
    const d = new Date(ms);
    dates.push(buildDateInfo(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()));
  }
  return dates;
}

module.exports = {
  parseDateInput,
  getDateRange
};
