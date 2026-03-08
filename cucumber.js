// cucumber.js - Cucumber configuration

const common = {
  requireModule: ['ts-node/register'],
  require: [
    'src/support/**/*.ts',
    'step-definitions/**/*.ts',
  ],
  paths: ['features/**/*.feature'],
  format: [
    'progress-bar',
    'json:reports/cucumber-report.json',
    'rerun:reports/rerun.txt',
    'html:reports/cucumber-report.html',
  ],
  formatOptions: {
    snippetInterface: 'async-await',
  },
  publishQuiet: true,
};

module.exports = {
  default: {
    ...common,
  },
  smoke: {
    ...common,
    tags: '@smoke',
  },
  sanity: {
    ...common,
    tags: '@sanity',
  },
  regression: {
    ...common,
    tags: '@regression',
  },
  parallel: {
    ...common,
    parallel: 3,
  },
};
