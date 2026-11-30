import { describe, expect, it } from 'vitest';
import { islandSearch, stylesheetPreload } from '../../../functions/_lib/build';

describe('list page cache key params', () => {
  it('keeps only the params the islands read, in a fixed order', () => {
    expect(islandSearch(new URL('https://x/jobs/?utm_source=wa&page=2&cursor=abc&fbclid=1'))).toBe(
      '?cursor=abc&page=2'
    );
    expect(islandSearch(new URL('https://x/categories/education/?kind=scholarship&ref=x'))).toBe(
      '?kind=scholarship'
    );
  });

  it('is empty when no island param is present (utm noise shares the page-1 entry)', () => {
    expect(islandSearch(new URL('https://x/jobs/?utm_campaign=launch&r=0.123'))).toBe('');
    expect(islandSearch(new URL('https://x/jobs/'))).toBe('');
  });
});

describe('stylesheet preload header', () => {
  it('preloads the shell\'s versioned stylesheet', () => {
    expect(stylesheetPreload('<head><link rel="stylesheet" href="/css/main.css?v=abc123"></head>')).toBe(
      '</css/main.css?v=abc123>; rel=preload; as=style'
    );
    expect(stylesheetPreload('<link rel=stylesheet href=/css/main.css?v=1>')).toBe('</css/main.css?v=1>; rel=preload; as=style');
  });
  it('sends nothing without a same-origin stylesheet', () => {
    expect(stylesheetPreload('<head></head>')).toBe('');
    expect(stylesheetPreload('<link rel="stylesheet" href="https://cdn.example/x.css">')).toBe('');
  });
});
