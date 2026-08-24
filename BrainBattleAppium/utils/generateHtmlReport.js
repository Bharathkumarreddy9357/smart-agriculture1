import fs from 'fs';
import path from 'path';

export function generateMobileHtmlReport(testResults, categoryStats, htmlPath = 'execution-report.html') {
  const total = testResults.length;
  const passed = testResults.filter(t => t.status === 'PASSED').length;
  const failed = total - passed;
  const passRate = ((passed / total) * 100).toFixed(1);

  const categoryRows = Object.keys(categoryStats || {}).map(cat => {
    const s = categoryStats[cat];
    const rate = ((s.passed / s.total) * 100).toFixed(1);
    return `
      <tr>
        <td style="font-weight: 500;">${cat}</td>
        <td>${s.total}</td>
        <td style="color: #10b981;">${s.passed}</td>
        <td style="color: ${s.failed > 0 ? '#ef4444' : '#9ca3af'};">${s.failed}</td>
        <td><span class="badge" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">${rate}%</span></td>
        <td>${(s.totalDuration / s.total).toFixed(1)} ms</td>
      </tr>
    `;
  }).join('');

  const sampleRows = testResults.slice(0, 50).map(t => `
    <tr>
      <td><code>${t.id}</code></td>
      <td>${t.category}</td>
      <td>${t.title}</td>
      <td><span class="badge" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">${t.status}</span></td>
      <td>${t.duration} ms</td>
    </tr>
  `).join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KisaanConnect — Mobile Appium Android Report</title>
  <style>
    body { background-color: #0b0f19; color: #f3f4f6; font-family: system-ui, sans-serif; padding: 2rem; margin: 0; }
    .header { display: flex; justify-content: space-between; border-bottom: 1px solid #1f2937; padding-bottom: 1rem; margin-bottom: 2rem; }
    .header h1 { margin: 0; background: linear-gradient(to right, #a7f3d0, #3b82f6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .card { background: #111827; border: 1px solid #1f2937; border-radius: 0.75rem; padding: 1.5rem; text-align: center; }
    .val { font-size: 2.2rem; font-weight: bold; margin-top: 0.4rem; color: #38bdf8; }
    table { width: 100%; border-collapse: collapse; background: #111827; border-radius: 0.75rem; overflow: hidden; border: 1px solid #1f2937; margin-bottom: 2rem; }
    th, td { padding: 0.85rem 1.25rem; text-align: left; border-bottom: 1px solid #1f2937; }
    th { background: #1f2937; color: #9ca3af; font-size: 0.8rem; text-transform: uppercase; }
    .badge { padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    code { font-family: monospace; color: #93c5fd; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>📱 KisaanConnect — Appium Android Test Execution</h1>
      <p style="color: #9ca3af; margin: 0.4rem 0 0 0;">Android Native Client Automated Test Summary</p>
    </div>
    <div style="color: #9ca3af;">Generated: ${new Date().toLocaleString()}</div>
  </div>

  <div class="grid">
    <div class="card"><div style="color: #9ca3af; font-size: 0.8rem; text-transform: uppercase;">Total Assertions</div><div class="val">${total}</div></div>
    <div class="card"><div style="color: #9ca3af; font-size: 0.8rem; text-transform: uppercase;">Passed</div><div class="val" style="color: #10b981;">${passed}</div></div>
    <div class="card"><div style="color: #9ca3af; font-size: 0.8rem; text-transform: uppercase;">Failed</div><div class="val" style="color: ${failed > 0 ? '#ef4444' : '#9ca3af'};">${failed}</div></div>
    <div class="card"><div style="color: #9ca3af; font-size: 0.8rem; text-transform: uppercase;">Pass Rate</div><div class="val" style="color: #c084fc;">${passRate}%</div></div>
  </div>

  <h2>📊 Category Metrics</h2>
  <table>
    <thead><tr><th>Category</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th><th>Avg Latency</th></tr></thead>
    <tbody>${categoryRows}</tbody>
  </table>

  <h2>🔍 Test Details (First 50)</h2>
  <table>
    <thead><tr><th>Test ID</th><th>Category</th><th>Title</th><th>Status</th><th>Duration</th></tr></thead>
    <tbody>${sampleRows}</tbody>
  </table>
</body>
</html>`;

  const dir = path.dirname(htmlPath);
  if (dir && dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(htmlPath, htmlContent);
  console.log(`[MobileHTML] Wrote HTML report to: ${htmlPath}`);
}
