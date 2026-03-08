const reporter = require('multiple-cucumber-html-reporter');
const fs = require('fs');
const reportPath = 'reports/cucumber-report.json';
if (!fs.existsSync(reportPath)) { console.log('No report JSON found'); process.exit(0); }
reporter.generate({
  jsonDir: 'reports',
  reportPath: 'reports/html',
  metadata: {
    browser: { name: 'chromium', version: 'latest' },
    device: 'CI Server',
    platform: { name: 'linux', version: 'Ubuntu 24' },
  },
  customData: {
    title: 'AML Pega BDD Test Report',
    data: [
      { label: 'Project', value: 'AML Pega Automation' },
      { label: 'Environment', value: process.env.ENV || 'dev' },
      { label: 'Date', value: new Date().toISOString() },
    ],
  },
});
console.log('Report generated at reports/html/index.html');
