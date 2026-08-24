import fs from 'fs';

export function appendToStepSummary(summaryText) {
  const stepSummaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (stepSummaryPath) {
    fs.appendFileSync(stepSummaryPath, summaryText + '\n');
    console.log('[StepSummary] Appended summary metrics to GITHUB_STEP_SUMMARY.');
  } else {
    console.log('[StepSummary] (Local execution) Summary:\n' + summaryText);
  }
}
