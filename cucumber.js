module.exports = {
  default: {
    paths: ['src/features/**/*.feature'],
    import: ['src/core/**/*.ts', 'src/steps/**/*.ts'],
    format: ['progress-bar', 'html:reports/cucumber-report.html']
  }
};
