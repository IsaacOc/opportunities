// /categories/<slug>/: category page with its first page server-rendered
// (see _lib/lists.ts). The index /categories/ stays static. A slug no
// category can have (bad percent-encoding, stray characters) is a 404.
import type { Env } from '../_lib/env';
import { notFound } from '../_lib/detail';
import { CATEGORY, serveIsland } from '../_lib/lists';
import { categorySlugFromPath } from '../../ui/app/src/components/listing/listingState';

export const onRequest: PagesFunction<Env, 'path'> = (ctx) => {
  const segs = ((ctx.params.path as string[] | undefined) ?? []).filter(Boolean);
  if (segs.length !== 1) return ctx.next();
  const url = new URL(ctx.request.url);
  if (categorySlugFromPath(url.pathname) === null) return notFound(ctx as never, url, 'job');
  return serveIsland(ctx as never, CATEGORY);
};
