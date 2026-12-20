const { run24PosWorkflow, getTodayIso } = require('./services/24-pos');

function parseCliArgs(argv) {
  const options = {
    startDate: null,
    endDate: null,
    outputPath: null,
    headless: true
  };
  const positional = [];

  for (const arg of argv) {
    if (arg === '--headed') {
      options.headless = false;
    } else if (arg.startsWith('--start=')) {
      options.startDate = arg.slice('--start='.length);
    } else if (arg.startsWith('--end=')) {
      options.endDate = arg.slice('--end='.length);
    } else if (arg.startsWith('--output=')) {
      options.outputPath = arg.slice('--output='.length);
    } else if (arg === '--headless=false') {
      options.headless = false;
    } else {
      positional.push(arg);
    }
  }

  if (!options.startDate) {
    options.startDate = positional[0] || getTodayIso();
  }
  if (!options.endDate) {
    options.endDate = positional[1] || options.startDate;
  }
  if (!options.outputPath) {
    options.outputPath = positional[2] || null;
  }

  return options;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));
  try {
    const result = await run24PosWorkflow(options);
    console.log(`Report written to: ${result.outputPath}`);
    console.log(`Summary: ${JSON.stringify(result.summaryRow)}`);
  } catch (err) {
    console.error(`24-POS automation failed: ${err.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  parseCliArgs,
  run24PosWorkflow
};
