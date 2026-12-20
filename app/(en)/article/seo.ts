import type { BlogArticleSummary } from 'babylovegrowth-next-js-blog';
import type { BlogPost } from '../blog/posts';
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

/**
 * Reconnects provider-supplied Article JSON-LD to this site's main `@graph`
 * entities so crawlers don't see disconnected publisher/website/app nodes.
 */
export function normalizeArticleJsonLd(
  data: Record<string, unknown>,
  { path }: { path: string }
): Record<string, unknown> {
  const url = `${siteUrl}${path}`;
  return {
    ...data,
    '@id': typeof data['@id'] === 'string' && data['@id'] ? data['@id'] : `${url}#article`,
    url: typeof data.url === 'string' && data.url ? data.url : url,
    mainEntityOfPage: { '@id': url },
    publisher: { '@id': organizationId },
    author: data.author ?? { '@id': organizationId },
    isPartOf: { '@id': websiteId },
    about: { '@id': applicationId },
  };
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'your',
  'how',
  'what',
  'why',
  'you',
  'can',
  'does',
  'from',
  'that',
  'this',
  'are',
  'not',
  'best',
  'app',
  'apps',
]);

function extractTokens(phrases: (string | undefined)[]): Set<string> {
  const tokens = new Set<string>();
  for (const phrase of phrases) {
    if (!phrase) continue;
    for (const token of phrase.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)) {
      if (token.length >= 3 && !STOP_WORDS.has(token)) {
        tokens.add(token);
      }
    }
  }
  return tokens;
}

function deterministicHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Selects related `/article` pages by keyword/title overlap instead of always
 * returning the 3 newest articles. Uses a slug-seeded tie-breaker so link
 * equity distributes evenly across the archive.
 */
export function getRelatedArticles(
  current: BlogArticleSummary,
  allArticles: BlogArticleSummary[],
  limit = 3
): BlogArticleSummary[] {
  const currentPhrases = [current.seedKeyword, ...current.keywords].filter((k): k is string => Boolean(k));
  const currentExact = new Set(currentPhrases.map((k) => k.toLowerCase().trim()));
  const currentTokens = extractTokens([...currentPhrases, current.title]);

  const scored = allArticles
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate) => {
      const candidatePhrases = [candidate.seedKeyword, ...candidate.keywords].filter((k): k is string => Boolean(k));
      let score = 0;
      for (const kw of candidatePhrases) {
        if (currentExact.has(kw.toLowerCase().trim())) {
          score += 4;
        }
      }
      const candidateTokens = extractTokens([...candidatePhrases, candidate.title]);
      for (const token of candidateTokens) {
        if (currentTokens.has(token)) {
          score += 1;
        }
      }
      return {
        article: candidate,
        score,
        tie: deterministicHash(`${current.slug}::${candidate.slug}`),
      };
    });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.tie - b.tie;
  });

  return scored.slice(0, limit).map((item) => item.article);
}

/**
 * Selects relevant native `/blog` guides for an `/article` page so external
 * articles reinforce the main blog's internal link graph.
 */
export function getRelatedBlogGuides(
  article: BlogArticleSummary,
  blogPosts: BlogPost[],
  limit = 3
): BlogPost[] {
  const articlePhrases = [article.seedKeyword, ...article.keywords].filter((k): k is string => Boolean(k));
  const articleExact = new Set(articlePhrases.map((k) => k.toLowerCase().trim()));
  const articleTokens = extractTokens([...articlePhrases, article.title]);

  const scored = blogPosts.map((post) => {
    let score = 0;
    for (const kw of post.keywords) {
      if (articleExact.has(kw.toLowerCase().trim())) {
        score += 4;
      }
    }
    const postTokens = extractTokens([...post.keywords, post.title, post.category]);
    for (const token of postTokens) {
      if (articleTokens.has(token)) {
        score += 1;
      }
    }
    return {
      post,
      score,
      tie: deterministicHash(`${article.slug}::${post.slug}`),
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.tie - b.tie;
  });

  return scored.slice(0, limit).map((item) => item.post);
}
