import { describe, expect, it } from 'vitest';
import { cvUploadErrorText, pollDelay, structureOutcome } from './cvUpload';

describe('CV sectioning outcome (PR 260, and older sync backends)', () => {
  it.each([
    [{ structure_status: 'processing', fully_processed: false }, 'processing'],
    [{ structure_status: 'done', fully_processed: true }, 'done'],
    [{ structure_status: 'failed' }, 'failed'],
    [{ fully_processed: true }, 'done'],
    [{ fully_processed: false }, 'failed'],
    [null, 'failed'],
  ])('%j -> %s', (s, out) => expect(structureOutcome(s as never)).toBe(out));

  it('polls quickly at first, then every 5 s', () => {
    expect(pollDelay(0)).toBe(2000);
    expect(pollDelay(10)).toBe(5000);
  });
});

describe('upload errors in plain words', () => {
  it.each([
    ['API 413: {"code":"document_too_large"}', /too large/],
    ['API 429: {"title":"rate_limited"}', /Wait a few minutes/],
    [
      'API 503: {"error":"could not queue CV sectioning","code":"enqueue_failed"}',
      /could not start reading/,
    ],
    ['API 422: {"code":"empty_cv"}', /could not read that file/],
    ['API 401: unauthorized', /Sign in again/],
    ['API 502: bad gateway', /did not go through/],
    ['HTTP 413', /too large/],
  ])('%s', (msg, re) => expect(cvUploadErrorText(new Error(msg))).toMatch(re));
});
