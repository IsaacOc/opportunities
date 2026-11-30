import type { Page, Route } from '@playwright/test';
import { API } from './mock';

const OVERVIEW = {
  counts: {
    active_jobs: 5566, hidden_jobs: 41, sources_active: 118, sources_paused: 6, sources_total: 124,
    queue_pending: 212, queue_processing: 8, queue_dead: 3, rejected_24h: 57, published_24h: 431,
    crawl_jobs_24h: 380, crawl_failed_24h: 12, active_runs: 4,
  },
  rejection_reasons: { duplicate: 31, expired: 14, low_quality: 12 },
  recent: [
    { canonical_id: 'c1', slug: 'accounts-assistant-at-hr-studio-1a2b', kind: 'job', title: 'Accounts Assistant', country: 'UG', remote: false, apply_url: 'https://example.com', last_seen_at: '2026-11-29T08:10:00Z', hidden: false },
    { canonical_id: 'c2', slug: 'qa-automation-engineer-at-watu-3c4d', kind: 'job', title: 'QA Automation Engineer', country: 'KE', remote: false, apply_url: 'https://example.com', last_seen_at: '2026-11-29T07:55:00Z', hidden: true },
  ],
  generated_at: '2026-11-29T09:00:00Z',
};

/** Admin API (api.stawi.org/admin/*): the ops overview, empty elsewhere. */
export async function mockAdminApi(page: Page) {
  await page.route(`${API}/admin/**`, async (r: Route) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
    const path = new URL(r.request().url()).pathname;
    if (path === '/admin/ops/overview') return r.fulfill({ status: 200, headers, json: OVERVIEW });
    return r.fulfill({ status: 200, headers, json: {} });
  });
}
