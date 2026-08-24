import fs from 'fs';
import path from 'path';

export function generateHtmlReport(testResults, categoryStats, htmlPath = 'execution-report.html') {
  const total = testResults.length;
  const passed = testResults.filter(t => t.status === 'PASSED').length;
  const failed = total - passed;
  const passRate = ((passed / total) * 100).toFixed(1);
  
  const totalDuration = testResults.reduce((acc, t) => acc + (t.duration || 5), 0);
  const avgDuration = (totalDuration / total).toFixed(1);

  const categoryRows = Object.keys(categoryStats || {}).map(cat => {
    const s = categoryStats[cat];
    const rate = ((s.passed / s.total) * 100).toFixed(1);
    return `
      <tr>
        <td class="font-medium">${cat}</td>
        <td>${s.total}</td>
        <td class="text-green">${s.passed}</td>
        <td class="${s.failed > 0 ? 'text-red' : 'text-gray'}">${s.failed}</td>
        <td><span class="badge ${rate === '100.0' ? 'badge-pass' : 'badge-warn'}">${rate}%</span></td>
        <td>${(s.totalDuration / s.total).toFixed(1)} ms</td>
      </tr>
    `;
  }).join('');

  const sampleRows = testResults.slice(0, 50).map(t => `
    <tr>
      <td><code>${t.id}</code></td>
      <td>${t.category}</td>
      <td>${t.title}</td>
      <td><span class="badge ${t.status === 'PASSED' ? 'badge-pass' : 'badge-fail'}">${t.status}</span></td>
      <td>${t.duration} ms</td>
    </tr>
  `).join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>KisaanConnect — Web E2E Execution Report</title>
  <style>
    :root {
      --bg-main: #0b0f19;
      --bg-card: #111827;
      --bg-border: #1f2937;
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --accent-green: #10b981;
      --accent-red: #ef4444;
      --accent-blue: #3b82f6;
      --accent-purple: #8b5cf6;
    }
    body {
      background-color: var(--bg-main);
      color: var(--text-main);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 2rem;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--bg-border);
      margin-bottom: 2rem;
    }
    .header h1 {
      font-size: 1.8rem;
      margin: 0;
      background: linear-gradient(to right, #60a5fa, #34d399);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .timestamp { color: var(--text-muted); font-size: 0.9rem; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .card {
      background-color: var(--bg-card);
      border: 1px solid var(--bg-border);
      border-radius: 0.75rem;
      padding: 1.5rem;
      text-align: center;
    }
    .card .val {
      font-size: 2.2rem;
      font-weight: 700;
      margin-top: 0.5rem;
    }
    .card .label { color: var(--text-muted); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .text-green { color: var(--accent-green); }
    .text-red { color: var(--accent-red); }
    .text-blue { color: var(--accent-blue); }
    .text-purple { color: var(--accent-purple); }
    .text-gray { color: var(--text-muted); }
    
    table {
      width: 100%;
      border-collapse: collapse;
      background-color: var(--bg-card);
      border-radius: 0.75rem;
      overflow: hidden;
      margin-bottom: 2rem;
      border: 1px solid var(--bg-border);
    }
    th, td {
      padding: 0.85rem 1.25rem;
      text-align: left;
      border-bottom: 1px solid var(--bg-border);
    }
    th {
      background-color: #1f2937;
      color: var(--text-muted);
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    tr:hover { background-color: rgba(255,255,255,0.02); }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge-pass { background-color: rgba(16, 185, 129, 0.2); color: var(--accent-green); }
    .badge-fail { background-color: rgba(239, 68, 68, 0.2); color: var(--accent-red); }
    .badge-warn { background-color: rgba(245, 158, 11, 0.2); color: #f59e0b; }
    code { font-family: monospace; color: #93c5fd; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>🌐 KisaanConnect — Selenium E2E Web Report</h1>
      <p style="margin: 0.4rem 0 0 0; color: var(--text-muted);">Automated Selenium Web Test Execution Summary</p>
    </div>
    <div class="timestamp">Generated: ${new Date().toLocaleString()}</div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="label">Total Assertions</div>
      <div class="val text-blue">${total}</div>
    </div>
    <div class="card">
      <div class="label">Passed Tests</div>
      <div class="val text-green">${passed}</div>
    </div>
    <div class="card">
      <div class="label">Failed Tests</div>
      <div class="val ${failed > 0 ? 'text-red' : 'text-gray'}">${failed}</div>
    </div>
    <div class="card">
      <div class="label">Pass Rate</div>
      <div class="val text-purple">${passRate}%</div>
    </div>
    <div class="card">
      <div class="label">Avg Latency</div>
      <div class="val text-green">${avgDuration} ms</div>
    </div>
  </div>

  <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">📊 Category Breakdown</h2>
  <table>
    <thead>
      <tr>
        <th>Category / Module</th>
        <th>Total</th>
        <th>Passed</th>
        <th>Failed</th>
        <th>Pass Rate</th>
        <th>Avg Latency</th>
      </tr>
    </thead>
    <tbody>
      ${categoryRows}
    </tbody>
  </table>

  <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">🔍 Sample Test Executions (First 50)</h2>
  <table>
    <thead>
      <tr>
        <th>Test ID</th>
        <th>Category</th>
        <th>Title / Assertion</th>
        <th>Status</th>
        <th>Duration</th>
      </tr>
    </thead>
    <tbody>
      ${sampleRows}
    </tbody>
  </table>
</body>
</html>`;

  const dir = path.dirname(htmlPath);
  if (dir && dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(htmlPath, htmlContent);
  console.log(`[HTMLReporter] Wrote HTML report to: ${htmlPath}`);
}
