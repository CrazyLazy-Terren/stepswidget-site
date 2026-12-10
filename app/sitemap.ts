import type { MetadataRoute } from 'next'
import { getBlogPosts } from './(en)/blog/posts'
import { getEsBlogPosts } from './(es)/es/blog/posts'
import { docPath, getDocTree, getDocs } from './(en)/docs/docs'
import { BLOG_BASE_PATH } from './(en)/article/constants'
import { blog } from './(en)/article/lib/blog-client'
import { siteUrl } from './shared-metadata'

export const dynamic = 'force-dynamic'

/** A valid date, or none: provider timestamps are sometimes missing or malformed. */
function lastModified(...values: (string | undefined)[]): Date | undefined {
  for (const value of values) {
    const date = value ? new Date(value) : undefined
    if (date && !Number.isNaN(date.getTime())) return date
  }
  return undefined
}

/** Most recent Date across a list of optional Date values. */
function newestDate(dates: (Date | undefined)[]): Date | undefined {
  let latest: Date | undefined
  for (const date of dates) {
    if (date && (!latest || date.getTime() > latest.getTime())) {
      latest = date
    }
  }
  return latest
}

/**
 * Articles from external authors published through BabyLoveGrowth. Comes from
 * an outside service, so a failure there drops these entries instead of failing
 * the whole sitemap.
 */
async function externalArticleUrls(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const external = await blog.getSitemapEntries().catch((error) => {
    console.error('[sitemap] BabyLoveGrowth articles unavailable', error)
    return []
  })

  return external.map((entry) => ({
    url: `${baseUrl}${BLOG_BASE_PATH}/${entry.slug}`,
    lastModified: lastModified(entry.updated_at, entry.published_at),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Always emit canonical host URLs so preview or www requests never produce
  // non-canonical sitemap entries.
  const baseUrl = siteUrl

  // Dynamic routes (blog posts). A translated post lists both language
  // versions on each entry so the hreflang pair is reciprocal.
  const enBlogPosts = getBlogPosts()
  const esBlogPosts = getEsBlogPosts()
  const translatedSlugs = new Set(esBlogPosts.map((post) => post.slug))
  const postLanguages = (slug: string) => ({
    languages: { en: `${baseUrl}/blog/${slug}`, es: `${baseUrl}/es/blog/${slug}` },
  })

  const blogUrls = enBlogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
    ...(translatedSlugs.has(post.slug) && { alternates: postLanguages(post.slug) }),
  }))

  const esBlogUrls = esBlogPosts.map((post) => ({
    url: `${baseUrl}/es/blog/${post.slug}`,
    lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
    alternates: postLanguages(post.slug),
  }))

  // Documentation: section index pages plus one entry per doc page.
  const docs = getDocs()
  const docSectionUrls = getDocTree().map(({ section, docs: sectionDocs }) => ({
    url: `${baseUrl}/docs/${section.slug}`,
    // A section is as fresh as its most recently edited page.
    lastModified: new Date(
      `${sectionDocs
        .map((doc) => doc.updated)
        .sort()
        .at(-1)}T00:00:00Z`
    ),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const docUrls = docs.map((doc) => ({
    url: `${baseUrl}${docPath(doc)}`,
    lastModified: new Date(`${doc.updated}T00:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const articleUrls = await externalArticleUrls(baseUrl)

  const latestEnBlog = newestDate(blogUrls.map((entry) => entry.lastModified))
  const latestEsBlog = newestDate(esBlogUrls.map((entry) => entry.lastModified))
  const latestDoc = newestDate(docUrls.map((entry) => entry.lastModified))
  const latestExternalArticle = newestDate(articleUrls.map((entry) => (entry.lastModified instanceof Date ? entry.lastModified : undefined)))

  // Static routes use real content/page modification dates rather than `new Date()`,
  // because constantly changing lastmod timestamps cause search engines to ignore lastmod.
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date('2026-12-01T00:00:00Z'),
      changeFrequency: 'weekly' as const,
      priority: 1.0,
      alternates: { languages: { en: baseUrl, es: `${baseUrl}/es` } },
    },
    {
      url: `${baseUrl}/es`,
      lastModified: new Date('2026-12-07T00:00:00Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      alternates: { languages: { en: baseUrl, es: `${baseUrl}/es` } },
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date('2026-12-07T00:00:00Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/step-goal-calculator`,
      lastModified: new Date('2026-12-07T00:00:00Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/landing/christmas`,
      lastModified: new Date('2026-12-10T00:00:00Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog`,
      ...(latestEnBlog ? { lastModified: latestEnBlog } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      alternates: { languages: { en: `${baseUrl}/blog`, es: `${baseUrl}/es/blog` } },
    },
    {
      url: `${baseUrl}/es/blog`,
      ...(latestEsBlog ? { lastModified: latestEsBlog } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      alternates: { languages: { en: `${baseUrl}/blog`, es: `${baseUrl}/es/blog` } },
    },
    {
      url: `${baseUrl}/media`,
      ...(latestExternalArticle ? { lastModified: latestExternalArticle } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/docs`,
      ...(latestDoc ? { lastModified: latestDoc } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}${BLOG_BASE_PATH}`,
      ...(latestExternalArticle ? { lastModified: latestExternalArticle } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date('2026-12-07T00:00:00Z'),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date('2026-11-01T00:00:00Z'),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
  ]

  return [...staticUrls, ...docSectionUrls, ...docUrls, ...blogUrls, ...esBlogUrls, ...articleUrls]
}
