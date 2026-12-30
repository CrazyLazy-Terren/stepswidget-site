import type { BlogPost } from './posts'

const INTERNAL_ORIGIN_RE = /^https?:\/\/(?:www\.)?stepswidget\.app(?=\/|$|\?|#)/i

/**
 * Converts absolute links pointing at stepswidget.app into site-relative paths
 * so internal links stay in the same tab and use Next.js client navigation.
 */
export function normalizeBlogHref(href: string | undefined): { href: string; isInternal: boolean; isHash: boolean } {
  const raw = href ?? ''
  if (raw.startsWith('#')) {
    return { href: raw, isInternal: true, isHash: true }
  }
  if (raw.startsWith('/')) {
    return { href: raw, isInternal: true, isHash: false }
  }
  if (INTERNAL_ORIGIN_RE.test(raw)) {
    const relative = raw.replace(INTERNAL_ORIGIN_RE, '') || '/'
    return { href: relative, isInternal: true, isHash: relative.startsWith('#') }
  }
  return { href: raw, isInternal: false, isHash: false }
}

/** Matches the GitHub-style slug used by the blog heading renderer. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export type TocEntry = {
  id: string
  text: string
}

/**
 * Extracts `##` headings from markdown for an auto-generated Table of Contents.
 * Returns an empty array when the post already includes a manual TOC near the top
 * or has fewer than 4 H2 sections.
 */
export function extractTocEntries(markdown: string): TocEntry[] {
  // Skip auto-TOC if the author already wrote an inline anchor TOC near the top.
  const intro = markdown.split('\n').slice(0, 50).join('\n')
  const manualAnchorLinks = intro.match(/\]\(#[a-z0-9-]+\)/gi)
  if (manualAnchorLinks && manualAnchorLinks.length >= 3) {
    return []
  }

  const entries: TocEntry[] = []
  let inCodeFence = false

  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence
      continue
    }
    if (inCodeFence) continue

    const match = line.match(/^##\s+(.+?)\s*$/)
    if (!match) continue

    const text = match[1]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[`*_]/g, '')
      .trim()
    const id = slugifyHeading(text)
    if (text && id) {
      entries.push({ id, text })
    }
  }

  return entries.length >= 4 ? entries : []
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
  'para',
  'como',
  'con',
  'los',
  'las',
  'del',
  'una',
  'que',
])

function keywordTokens(post: BlogPost): Set<string> {
  const tokens = new Set<string>()
  for (const phrase of [...post.keywords, post.title]) {
    for (const token of phrase.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)) {
      if (token.length >= 3 && !STOP_WORDS.has(token)) {
        tokens.add(token)
      }
    }
  }
  return tokens
}

function deterministicHash(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Selects related posts by keyword & category relevance rather than purely
 * newest-first, so internal link equity spreads across the entire archive.
 */
export function getRelatedPosts(current: BlogPost, allPosts: BlogPost[], limit = 3): BlogPost[] {
  const currentTokens = keywordTokens(current)
  const currentKeywords = new Set(current.keywords.map((k) => k.toLowerCase()))

  const scored = allPosts
    .filter((post) => post.slug !== current.slug)
    .map((post) => {
      let score = post.category === current.category ? 2 : 0
      for (const kw of post.keywords) {
        if (currentKeywords.has(kw.toLowerCase())) score += 4
      }
      const tokens = keywordTokens(post)
      for (const token of tokens) {
        if (currentTokens.has(token)) score += 1
      }
      return { post, score, tie: deterministicHash(`${current.slug}::${post.slug}`) }
    })

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    // Deterministic tie-breaker varied by current slug so posts in the same
    // category don't all point to the identical 3 articles.
    return a.tie - b.tie
  })

  return scored.slice(0, limit).map((item) => item.post)
}
