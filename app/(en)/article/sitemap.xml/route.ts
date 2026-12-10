import { siteUrl } from '../../../shared-metadata';
import { BLOG_BASE_PATH } from '../constants';
import { blog } from '../lib/blog-client';

// Rendered per request: articles change in BabyLoveGrowth, not at build time.
export const dynamic = 'force-dynamic';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function validIsoDate(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    if (!value) continue;
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }
  return undefined;
}

export async function GET(): Promise<Response> {
  const baseUrl = siteUrl;
  const entries = await blog.getSitemapEntries().catch((error) => {
    console.error('[article/sitemap] BabyLoveGrowth articles unavailable', error);
    return [];
  });

  const latestArticleDate = entries
    .map((entry) => validIsoDate(entry.updated_at, entry.published_at))
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  const indexEntry = `  <url>\n    <loc>${escapeXml(`${baseUrl}${BLOG_BASE_PATH}`)}</loc>${
    latestArticleDate ? `\n    <lastmod>${latestArticleDate}</lastmod>` : ''
  }\n  </url>`;

  const articleEntries = entries.map((entry) => {
    const loc = escapeXml(`${baseUrl}${BLOG_BASE_PATH}/${entry.slug}`);
    const iso = validIsoDate(entry.updated_at, entry.published_at);
    const lastmod = iso ? `\n    <lastmod>${iso}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`;
  });

  const urls = [indexEntry, ...articleEntries].join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
