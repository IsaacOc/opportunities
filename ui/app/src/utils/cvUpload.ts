// CV upload outcomes (PR 260): sectioning runs in the background after
// PUT /me/cv, so the upload answers "processing" and GET /me/cv reports
// processing | done | failed. Older backends section synchronously and answer
// fully_processed directly; both are handled.

export type StructureStatus = 'processing' | 'done' | 'failed';

/** What an upload or a GET /me/cv says about sectioning. */
export interface CVStructureState {
  structure_status?: StructureStatus | string;
  fully_processed?: boolean;
}

/**
 * done: fields are merged; processing: keep polling; failed: sectioning
 * failed; unknown: an old backend that said nothing (treat as done when
 * fully_processed, else failed).
 */
export function structureOutcome(s: CVStructureState | null | undefined): StructureStatus {
  if (!s) return 'failed';
  if (s.structure_status === 'processing') return 'processing';
  if (s.structure_status === 'done' || s.fully_processed) return 'done';
  return 'failed';
}

/** Delay before the nth poll (0-based): quick at first, then every 5 s. */
export function pollDelay(n: number): number {
  return n < 5 ? 2000 : 5000;
}

/** Give up polling after this long and say so calmly; the work may still finish. */
export const POLL_LIMIT_MS = 5 * 60 * 1000;

/**
 * A plain sentence for a failed upload. The auth runtime reports HTTP errors
 * as "API <status>: <body>"; the body carries the problem code.
 */
export function cvUploadErrorText(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const status = Number(msg.match(/^(?:API|HTTP) (\d{3})/)?.[1] ?? 0);
  const has = (re: RegExp) => re.test(msg);

  if (status === 413 || has(/document_too_large|too large/i)) {
    return 'That file is too large. Upload a shorter CV (a few pages as PDF or Word).';
  }
  if (status === 429 || has(/rate_limited/i)) {
    return 'You have uploaded several CVs in a short time. Wait a few minutes, then try again.';
  }
  if (has(/enqueue_failed/i)) {
    return 'Your CV is saved, but we could not start reading it just now. Try again in a minute.';
  }
  if (has(/text_extraction|empty_cv|unsupported/i)) {
    return 'We could not read that file. Try a text-based PDF, Word or TXT file (not a scanned image).';
  }
  if (has(/structure_unavailable|structure_failed/i)) {
    return 'We could not read the sections of your CV. Try uploading it again.';
  }
  if (status === 401 || has(/not authenticated|TOKEN_|API_UNAUTHORIZED/)) {
    return 'Your session has ended. Sign in again, then upload your CV.';
  }
  if (status >= 500 || has(/store_failed|NETWORK|OFFLINE|Failed to fetch/i)) {
    return 'The upload did not go through. Try again in a moment.';
  }
  return 'Could not upload your CV. Try again.';
}
