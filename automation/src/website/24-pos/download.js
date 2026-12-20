const fs = require('fs');
const path = require('path');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function triggerAndSaveDownload(context, page, triggerAction, targetDir, baseName, timeoutMs = 45000) {
  fs.mkdirSync(targetDir, { recursive: true });

  const pagesBefore = new Set(context.pages());
  const extraPages = new Set();
  let popupPage = null;
  let settled = false;
  let timer = null;
  let resolveDownload;
  let rejectDownload;

  const downloadPromise = new Promise((resolve, reject) => {
    resolveDownload = resolve;
    rejectDownload = reject;
  });

  const cleanup = () => {
    if (timer) {
      clearTimeout(timer);
    }
    page.off('download', handleDownload);
    context.off('page', onPage);
  };

  const handleDownload = (download) => {
    if (settled) {
      return;
    }
    settled = true;
    clearTimeout(timer);
    resolveDownload(download);
  };

  const onPage = (newPage) => {
    if (newPage === page || pagesBefore.has(newPage)) {
      return;
    }
    extraPages.add(newPage);
    popupPage = newPage;
    newPage.once('download', handleDownload);
  };

  page.once('download', handleDownload);
  context.on('page', onPage);
  timer = setTimeout(() => {
    if (!settled) {
      settled = true;
      rejectDownload(new Error(`Timed out waiting for download (${baseName})`));
    }
  }, timeoutMs);

  try {
    await triggerAction();
  } catch (err) {
    cleanup();
    throw err;
  }

  let download;
  try {
    download = await downloadPromise;
  } catch (err) {
    if (popupPage && !popupPage.isClosed()) {
      const popupExcel = popupPage.locator('button:has-text("excel"), a:has-text("excel")').first();
      if ((await popupExcel.count()) > 0) {
        const [popupDownload] = await Promise.all([
          popupPage.waitForEvent('download', { timeout: timeoutMs }),
          popupExcel.click()
        ]);
        download = popupDownload;
      } else {
        cleanup();
        await popupPage.close().catch(() => null);
        throw err;
      }
    } else {
      cleanup();
      throw err;
    }
  }

  const suggested = download.suggestedFilename();
  const ext = path.extname(suggested) || '.xls';
  const destPath = path.join(targetDir, `${baseName}${ext}`);
  await download.saveAs(destPath);

  await delay(150);
  cleanup();
  for (const openPage of context.pages()) {
    if (openPage !== page && !pagesBefore.has(openPage) && !openPage.isClosed()) {
      await openPage.close().catch(() => null);
    }
  }
  for (const extra of extraPages) {
    if (!extra.isClosed()) {
      await extra.close().catch(() => null);
    }
  }

  const stat = fs.statSync(destPath);
  if (stat.size === 0) {
    throw new Error(`Downloaded file is empty: ${destPath}`);
  }

  return destPath;
}

module.exports = {
  triggerAndSaveDownload
};
