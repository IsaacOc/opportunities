import type { Page, Route } from '@playwright/test';
import { API } from './mock';

type Job = { id: string; title: string; description: string; location: string; status: string; visibility: string; opportunity_id?: string; employer_name?: string };
type App = { id: string; job_id: string; profile_id: string; stage: string; source: string; status: string; summary?: string; cover_note?: string; consent_at?: string; employer_name?: string };

/**
 * protojson as the real server writes it: lowerCamelCase keys, zero values
 * ("", 0, false, []) left out. fixtures/hire-recorded.json holds real
 * responses; unit/hire-wire.test.ts checks this mock against them.
 */
export function toWire(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(toWire);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined || val === null || val === '' || val === 0 || val === false) continue;
      if (Array.isArray(val) && val.length === 0) continue;
      out[k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())] = toWire(val);
    }
    return out;
  }
  return v;
}

/**
 * Stateful in-memory ATS (ats.v1.AtsService over Connect JSON) for the
 * Hire e2e tests. State is kept with proto field names; every response goes
 * out through toWire. Mutations persist for the page's lifetime, so a test can
 * post a job and then find it in the list. `calls` records every method.
 */
export function hireBackend(
  seed: {
    jobs?: Job[];
    apps?: App[];
    /** Candidate side: the signed-in person's own applications (with job_title). */
    myApps?: (App & { job_title?: string })[];
    /** Interviews per application id; slots per interview id. */
    interviews?: Record<string, { id: string; status: string; slot_start?: string }[]>;
    slots?: Record<string, { start: string; end: string }[]>;
  } = {}
) {
  const jobs: Job[] = [...(seed.jobs ?? [])];
  const apps: App[] = [...(seed.apps ?? [])];
  const calls: { method: string; body: Record<string, unknown> }[] = [];
  let n = 100;

  const handlers: Record<string, (b: Record<string, unknown>) => unknown> = {
    GetDashboard: () => ({
      dashboard: {
        open_jobs: jobs.filter((j) => j.status !== 'closed').length,
        active_applications: apps.filter((a) => a.status === 'active').length,
        interviews_this_week: 0,
        upcoming_interviews: [],
        needs_attention: [],
      },
    }),
    ListJobs: () => ({ jobs }),
    CreateJob: (b) => {
      const job = {
        id: `job_${n++}`,
        title: String(b.title),
        description: String(b.description ?? ''),
        location: String(b.location ?? ''),
        employer_name: String(b.employer_name ?? ''),
        status: 'open',
        visibility: 'private',
      };
      jobs.unshift(job);
      return { job };
    },
    PublishJob: (b) => {
      const j = jobs.find((x) => x.id === b.id)!;
      // The listing id is the job id (apps/ats #262).
      return { job: Object.assign(j, { visibility: 'published', opportunity_id: j.id, status: j.status === 'draft' ? 'open' : j.status }) };
    },
    UnpublishJob: (b) => ({ job: Object.assign(jobs.find((j) => j.id === b.id)!, { visibility: 'private' }) }),
    // Closing also takes the job off the board (apps/ats CloseJob).
    CloseJob: (b) => ({ job: Object.assign(jobs.find((j) => j.id === b.id)!, { status: 'closed', visibility: 'private' }) }),
    ListApplications: (b) => ({ applications: apps.filter((a) => a.job_id === b.job_id) }),
    ListTalent: () => ({ talent: [] }),
    AdvanceApplication: (b) => {
      const a = apps.find((x) => x.id === b.id)!;
      a.stage = String(b.to_stage);
      if (a.stage === 'rejected') a.status = 'rejected';
      return { application: a };
    },
    HireApplication: (b) => ({ application: Object.assign(apps.find((x) => x.id === b.id)!, { stage: 'hired' }) }),
    ListMyApplications: () => ({ applications: seed.myApps ?? [] }),
    ListInterviews: (b) => ({ interviews: seed.interviews?.[String(b.application_id)] ?? [] }),
    ListInterviewSlots: (b) => ({ slots: seed.slots?.[String(b.interview_id)] ?? [] }),
  };

  async function install(page: Page) {
    await page.route(`${API}/ats/**`, async (r: Route) => {
      const req = r.request();
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors() });
      const method = new URL(req.url()).pathname.split('/').pop()!;
      const body = (req.postDataJSON() ?? {}) as Record<string, unknown>;
      calls.push({ method, body });
      const h = handlers[method];
      if (!h) return r.fulfill({ status: 501, headers: cors(), json: { code: 'unimplemented', message: `${method} is not mocked` } });
      return r.fulfill({ status: 200, headers: cors(), json: toWire(h(body)) });
    });
  }

  /** One call as the browser would see it (for unit/hire-wire.test.ts). */
  function respond(method: string, body: Record<string, unknown>): unknown {
    const h = handlers[method];
    if (!h) throw new Error(`${method} is not mocked`);
    return toWire(h(body));
  }

  return { install, respond, jobs, apps, calls };
}

function cors() {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
  };
}
