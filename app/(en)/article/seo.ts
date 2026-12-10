import { siteUrl } from '../../shared-metadata';
import { applicationId, organizationId, websiteId } from '../../structured-data';

/** Longest meta description search engines show before truncating it. */
const MAX_DESCRIPTION = 160;

/**
 * Trims an article's meta description to what a results page shows, cutting at
 * a word boundary. The descriptions come from the article providers, so their
 * length isn't ours to edit at the source.
 */
export function clampDescription(text: string | undefined): string | undefined {
  if (!text) {
    return undefined;
  }
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= MAX_DESCRIPTION) {
    return clean;
  }
  const cut = clean.slice(0, MAX_DESCRIPTION - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '');
  return `${atWord}…`;
}

/**
 * Article bodies carry their own `<h1>` repeating the title (after any inline
 * JSON-LD scripts), which the page header already renders as the page's one
 * H1. Drop that first heading and demote any other `<h1>` to `<h2>`.
 */
export function normalizeArticleHtml(html: string): string {
  return html
    .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, '')
    .replace(/<h1\b/gi, '<h2')
    .replace(/<\/h1>/gi, '</h2>');
}

/** Article schema for an article whose provider didn't send its own. */
export function articleSchema({
  path,
  title,
  description,
  image,
  publishedAt,
  updatedAt,
  author,
}: {
  path: string;
  title: string;
  description?: string;
  image?: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
}): Record<string, unknown> {
  const url = `${siteUrl}${path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: title,
    description,
    url,
    mainEntityOfPage: { '@id': url },
    image: image ? [image] : undefined,
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    inLanguage: 'en-US',
    author: author ? { '@type': 'Person', name: author } : { '@id': organizationId },
    publisher: { '@id': organizationId },
    isPartOf: { '@id': websiteId },
    about: { '@id': applicationId },
  };
}
