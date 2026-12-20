async function selectCalendarDate(page, inputSelector, dateInfo) {
  const input = page.locator(inputSelector);
  await input.waitFor({ state: 'visible', timeout: 15000 });
  await input.click();

  const datepicker = page.locator('#ui-datepicker-div');
  await datepicker.waitFor({ state: 'visible', timeout: 10000 });

  const monthSelect = datepicker.locator('.ui-datepicker-month');
  await monthSelect.waitFor({ state: 'visible', timeout: 10000 });
  await monthSelect.selectOption(String(dateInfo.monthIndex));

  const yearSelect = datepicker.locator('.ui-datepicker-year');
  const yearValue = await yearSelect.evaluate((sel, target) => {
    const options = Array.from(sel.options);
    const matchAd = options.find(
      (opt) => opt.value === String(target.year) || opt.textContent.trim() === String(target.year)
    );
    if (matchAd) {
      return matchAd.value;
    }
    const matchBe = options.find(
      (opt) =>
        opt.value === String(target.buddhistYear) ||
        opt.textContent.trim() === String(target.buddhistYear)
    );
    return matchBe ? matchBe.value : null;
  }, dateInfo);

  if (!yearValue) {
    throw new Error(`Year ${dateInfo.year} (${dateInfo.buddhistYear}) not found in calendar dropdown`);
  }

  await yearSelect.selectOption(yearValue);

  const dayLink = datepicker
    .locator('.ui-datepicker-calendar td a')
    .filter({ hasText: new RegExp(`^${dateInfo.day}$`) });
  await dayLink.first().click();
}

async function selectDateRange(page, startDateInfo, endDateInfo) {
  await selectCalendarDate(page, '#datepicker-th1', startDateInfo);
  await selectCalendarDate(page, '#datepicker-th2', endDateInfo);
}

module.exports = {
  selectCalendarDate,
  selectDateRange
};
