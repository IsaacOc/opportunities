import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeEntities, fetchRelated, splitRelated } from './related';

// fetch is the browser boundary to the discovery API; stub it to see the URL.
afterEach(() => vi.unstubAllGlobals());

const row = (slug: string) => ({ slug }) as never;

describe('fetchRelated', () => {
  it('calls the discovery API origin, not the site origin', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ source_slug: 'a', count: 1, results: [{ slug: 'b' }] }), {
        status: 200,
      })
    );
    vi.stubGlobal('fetch', fetchMock);
    const out = await fetchRelated('qa-engineer-1', 4);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]![0])).toBe(
      'https://api.stawi.org/opportunities/api/opportunities/qa-engineer-1/related?limit=4'
    );
    expect(out).toEqual({ similar: [{ slug: 'b' }], sameCompany: [] });
  });

  it('treats an API error as "no related jobs"', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('nope', { status: 404 })));
    await expect(fetchRelated('x')).resolves.toEqual({ similar: [], sameCompany: [] });
  });
});

describe('splitRelated', () => {
  it('reads the new similar / same_company lists', () => {
    expect(
      splitRelated(
        { source_slug: 'me', similar: [row('a'), row('b')], same_company: [row('c')] },
        'me'
      )
    ).toEqual({ similar: [row('a'), row('b')], sameCompany: [row('c')] });
  });

  it('falls back to results when the API has not split them yet', () => {
    expect(splitRelated({ source_slug: 'me', results: [row('a')] }, 'me')).toEqual({
      similar: [row('a')],
      sameCompany: [],
    });
  });

  it('never lists the page itself, and a job in both lists shows once', () => {
    expect(
      splitRelated(
        {
          source_slug: 'me',
          similar: [row('me'), row('a'), row('c')],
          same_company: [row('c'), row('me')],
        },
        'me'
      )
    ).toEqual({ similar: [row('a')], sameCompany: [row('c')] });
  });

  it('tolerates junk', () => {
    expect(
      splitRelated({ source_slug: 'me', similar: 'x' as never, same_company: null as never }, 'me')
    ).toEqual({
      similar: [],
      sameCompany: [],
    });
    expect(splitRelated(null, 'me')).toEqual({ similar: [], sameCompany: [] });
  });
});

describe('related rails', () => {
  it('decode HTML entities in titles and names', () => {
    expect(decodeEntities('AT&amp;T &#38; Sons &#x27;Ltd&#x27; &lt;b&gt; &bogus;')).toBe(
      "AT&T & Sons 'Ltd' <b> &bogus;"
    );
    const out = splitRelated(
      {
        source_slug: 'me',
        similar: [{ slug: 'a', title: 'Q&amp;A Lead', company: 'AT&amp;T' } as never],
      },
      'me'
    );
    expect(out.similar[0]).toMatchObject({ title: 'Q&A Lead', company: 'AT&T' });
  });

  it('give up after the timeout instead of hanging', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_u: string, init: RequestInit) =>
          new Promise((_, reject) =>
            init.signal?.addEventListener('abort', () =>
              reject(new DOMException('timed out', 'TimeoutError'))
            )
          )
      )
    );
    const p = fetchRelated('slow');
    await vi.advanceTimersByTimeAsync(6100);
    await expect(p).resolves.toEqual({ similar: [], sameCompany: [] });
    vi.useRealTimers();
  });
});
