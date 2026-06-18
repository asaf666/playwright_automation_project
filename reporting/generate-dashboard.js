#!/usr/bin/env node
/**
 * Transforms a Playwright JSON report into the interactive dashboard HTML.
 *
 *   node reporting/generate-dashboard.js [report.json] [output.html]
 *
 * Defaults: reads ./report.json, writes ./playwright-dashboard.html
 */
const fs = require('fs');
const path = require('path');

const reportPath = process.argv[2] || path.resolve('report.json');
const outPath = process.argv[3] || path.resolve('playwright-dashboard.html');
const templatePath = path.join(__dirname, 'dashboard.template.html');

if (!fs.existsSync(reportPath)) {
  console.error('✗ Report not found: ' + reportPath + '\n  Run "npx playwright test" first (the JSON reporter writes report.json).');
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));

const os = require('os');
const root = process.cwd();
const home = os.homedir();
// Strip ANSI colour codes AND any absolute machine paths (so the report never
// leaks a username / local directory structure when published).
function sanitize(s) {
  let out = String(s == null ? '' : s).replace(/\x1b?\[[0-9;]*m/g, '');
  for (const p of [root + path.sep, root + '/', root + '\\', root]) out = out.split(p).join('');
  for (const h of [home + path.sep, home + '/', home + '\\', home]) out = out.split(h).join('~/');
  return out;
}
const STATUS = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' };

function collectTags(spec, test) {
  const out = new Set();
  [].concat(spec.tags || [], test.tags || []).forEach((t) => out.add(String(t).replace(/^@/, '')));
  (String(spec.title || '').match(/@[\w-]+/g) || []).forEach((t) => out.add(t.slice(1)));
  return [...out];
}

const tests = [];
let counter = 0;

function walk(suite, parentFile) {
  const file = suite.file || parentFile;
  for (const spec of suite.specs || []) {
    const specFile = spec.file || file;
    for (const test of spec.tests || []) {
      const results = test.results || [];
      const last = results[results.length - 1] || {};
      const status = STATUS[test.status] || test.status || 'unknown';
      const errObj = (last.errors && last.errors[0]) || last.error;
      const error = errObj ? sanitize(errObj.message || errObj.value || '') : '';
      const duration = results.reduce((sum, r) => sum + (r.duration || 0), 0);
      const attachments = (last.attachments || []).map((a) => {
        let href = '';
        if (a.path) {
          href = path.relative(path.dirname(outPath), a.path).split(path.sep).join('/');
        } else if (a.body != null) {
          const b64 = Buffer.isBuffer(a.body) ? a.body.toString('base64') : String(a.body);
          href = 'data:' + (a.contentType || 'application/octet-stream') + ';base64,' + b64;
        }
        return { name: a.name, contentType: a.contentType || '', href };
      });
      tests.push({
        id: 'tc' + counter++,
        title: spec.title,
        project: test.projectName || (last && last.workerIndex != null ? 'default' : 'default'),
        file: path.relative(process.cwd(), specFile).replace(/\\/g, '/'),
        line: spec.line || 0,
        status,
        duration,
        tags: collectTags(spec, test),
        error,
        errorFirstLine: error ? error.split('\n').find((l) => l.trim()) || error.split('\n')[0] : '',
        attachments,
      });
    }
  }
  for (const child of suite.suites || []) walk(child, file);
}
(report.suites || []).forEach((s) => walk(s, s.file));

const projects = [...new Set(tests.map((t) => t.project))].sort();
const stats = report.stats || {};
const startTime = stats.startTime ? new Date(stats.startTime).getTime() : null;
const duration = stats.duration != null ? stats.duration : null;
const endTime = startTime != null && duration != null ? startTime + duration : null;

const data = {
  meta: { startTime, endTime, duration },
  projects,
  tests,
};

const template = fs.readFileSync(templatePath, 'utf-8');
const html = template.replace('/*__DATA__*/ null', JSON.stringify(data));
fs.writeFileSync(outPath, html);

const c = tests.reduce((a, t) => ((a[t.status] = (a[t.status] || 0) + 1), a), {});
console.log('✓ Dashboard written to ' + path.relative(process.cwd(), outPath));
console.log('  ' + tests.length + ' tests across ' + projects.length + ' project(s): ' +
  Object.entries(c).map(([k, v]) => v + ' ' + k).join(', '));
