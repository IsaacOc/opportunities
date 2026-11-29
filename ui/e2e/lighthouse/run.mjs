#!/usr/bin/env node
// Lighthouse performance budgets (mobile, simulated slow 4G) for the pages
// that carry the acquisition funnel: home, the jobs list and a job page.
//
// Runs against a copy of the built site (ui/public) whose API URL points at
// the local fixture server, so numbers do not depend on production data or
// latency. Budgets: performance >= 90, LCP <= 2.5s, CLS <= 0.1, and the JS
// shipped to a job page. Reports land in lighthouse/reports/.
//
//   node lighthouse/run.mjs                 # local build
//   BASE_URL=https://preview... node ...    # a deployed preview (no fixtures)
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { JOBS } from '../fixtures/data.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const E2E = resolve(HERE, '..');
const REPORTS = join(HERE, 'reports');
const SITE_PORT = 8789;
const API_PORT = 8791;

export const BUDGETS = { performance: 0.9, lcpMs: 2500, cls: 0.1, jobPageJsKb: 200 };
// Pages measured but not yet gating. The job page paints its title only
// after the bundle and the API call (about 2.6s on simulated slow 4G); the
// server-rendered job page (plan 1.1, Pages Function) removes that wait.
// Drop it from this set when that lands.
const NOT_YET_GATING = new Set(['job-detail']);
const PAGES = [
  ['home', '/?force=1'],
  ['jobs', '/jobs/'],
  ['job-detail', `/jobs/${JOBS[0].slug}/`],
];

function walk(dir, fn) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, fn);
    else fn(p);
  }
}

async function waitFor(url, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timed out waiting for ${url}`);
}

const children = [];
function start(cmd, args, env = {}, cwd = E2E) {
  const c = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'ignore' });
  children.push(c);
  return c;
}

async function localSite() {
  const pub = join(E2E, '.lh-public');
  rmSync(pub, { recursive: true, force: true });
  cpSync(resolve(E2E, '../public'), pub, { recursive: true });
  walk(pub, (f) => {
    if (!f.endsWith('.html')) return;
    const s = readFileSync(f, 'utf8');
    const out = s.replaceAll('https://api.stawi.org/opportunities', `http://127.0.0.1:${API_PORT}/opportunities`);
    if (out !== s) writeFileSync(f, out);
  });
  start('node', ['fixture-api.mjs'], { FIXTURE_API_PORT: String(API_PORT) });
  // From the repo root, where Pages looks for functions/ (server-rendered
  // job and list pages), as in playwright.config.ts.
  const state = join(E2E, '.lh-wrangler-state');
  rmSync(state, { recursive: true, force: true });
  start(join(E2E, 'node_modules/.bin/wrangler'), ['pages', 'dev', pub, '--persist-to', state, '--port', String(SITE_PORT),
    '--inspector-port', '9239', '--ip', '127.0.0.1',
    '--binding', `JOBS_API_URL=http://127.0.0.1:${API_PORT}/opportunities`,
    '--binding', 'SITE_URL=https://opportunities.stawi.org', '--compatibility-date=2026-11-01'],
    { WRANGLER_SEND_METRICS: 'false' }, resolve(E2E, '../..'));
  const base = `http://127.0.0.1:${SITE_PORT}`;
  await waitFor(`http://127.0.0.1:${API_PORT}/__hits`);
  await waitFor(`${base}/`);
  return base;
}

async function main() {
  const base = process.env.BASE_URL || (await localSite());
  mkdirSync(REPORTS, { recursive: true });
  const chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME || '/usr/bin/google-chrome',
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });
  const rows = [];
  const failures = [];
  const warnings = [];
  try {
    for (const [name, path] of PAGES) {
      // Warm the server once so the first page is not measuring a cold worker.
      await fetch(base + path).catch(() => {});
      const r = await lighthouse(base + path, {
        port: chrome.port,
        output: ['html', 'json'],
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        logLevel: 'error',
      });
      const lhr = r.lhr;
      writeFileSync(join(REPORTS, `${name}.report.html`), r.report[0]);
      writeFileSync(join(REPORTS, `${name}.report.json`), r.report[1]);
      const a = lhr.audits;
      const jsKb =
        (a['resource-summary']?.details?.items?.find((i) => i.resourceType === 'script')?.transferSize ?? 0) / 1024;
      const row = {
        page: name,
        performance: Math.round(lhr.categories.performance.score * 100),
        accessibility: Math.round(lhr.categories.accessibility.score * 100),
        bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
        seo: Math.round(lhr.categories.seo.score * 100),
        fcpMs: Math.round(a['first-contentful-paint'].numericValue),
        lcpMs: Math.round(a['largest-contentful-paint'].numericValue),
        cls: Number(a['cumulative-layout-shift'].numericValue.toFixed(3)),
        tbtMs: Math.round(a['total-blocking-time'].numericValue),
        jsKb: Math.round(jsKb),
        totalKb: Math.round(a['total-byte-weight'].numericValue / 1024),
      };
      rows.push(row);
      const fail = (msg) => (NOT_YET_GATING.has(name) ? warnings : failures).push(msg);
      if (lhr.categories.performance.score < BUDGETS.performance) fail(`${name}: performance ${row.performance} < ${BUDGETS.performance * 100}`);
      if (row.lcpMs > BUDGETS.lcpMs) fail(`${name}: LCP ${row.lcpMs}ms > ${BUDGETS.lcpMs}ms`);
      if (row.cls > BUDGETS.cls) fail(`${name}: CLS ${row.cls} > ${BUDGETS.cls}`);
      if (name === 'job-detail' && row.jsKb > BUDGETS.jobPageJsKb) failures.push(`${name}: JS ${row.jsKb}KB > ${BUDGETS.jobPageJsKb}KB`);
    }
  } finally {
    await chrome.kill();
    for (const c of children) c.kill();
  }
  console.table(rows);
  writeFileSync(join(REPORTS, 'summary.json'), JSON.stringify(rows, null, 2) + '\n');
  if (warnings.length) console.warn('\nOver budget (not gating yet):\n  ' + warnings.join('\n  '));
  if (failures.length) {
    console.error('\nLighthouse budgets failed:\n  ' + failures.join('\n  '));
    // LH_REPORT_ONLY=1 records numbers without failing (used until a page is
    // brought under budget, then removed so the budget gates merges).
    if (!process.env.LH_REPORT_ONLY) process.exit(1);
    return;
  }
  console.log('Lighthouse budgets met.');
}

main().catch((e) => {
  for (const c of children) c.kill();
  console.error(e);
  process.exit(1);
});
