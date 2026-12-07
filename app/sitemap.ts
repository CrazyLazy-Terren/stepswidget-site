import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getBlogPosts } from './(en)/blog/posts'
import { getEsBlogPosts } from './(es)/es/blog/posts'
import { docPath, getDocTree, getDocs } from './(en)/docs/docs'
import { BLOG_BASE_PATH } from './(en)/article/constants'
import { blog } from './(en)/article/lib/blog-client'
import { NEW_ARTICLE_BASE_PATH, getAllArticles, postDate } from './(en)/newarticle/store'

export const dynamic = 'force-dynamic'

/** A valid date, or none: provider timestamps are sometimes missing or malformed. */
function lastModified(...values: (string | undefined)[]): Date | undefined {
  for (const value of values) {
    const date = value ? new Date(value) : undefined
    if (date && !Number.isNaN(date.getTime())) return date
  }
  return undefined
}

/**
 * Articles published through BabyLoveGrowth and the postarticle webhook. Both
 * come from outside services, so a failure there drops these entries instead
 * of failing the whole sitemap.
 */
async function articleUrls(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const [external, webhook] = await Promise.all([
    blog.getSitemapEntries().catch((error) => {
      console.error('[sitemap] BabyLoveGrowth articles unavailable', error)
      return []
    }),
    getAllArticles().catch((error) => {
      console.error('[sitemap] newarticle articles unavailable', error)
      return []
    }),
  ])

  return [
    ...external.map((entry) => ({
      url: `${baseUrl}${BLOG_BASE_PATH}/${entry.slug}`,
      lastModified: lastModified(entry.updated_at, entry.published_at),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...webhook.map((article) => ({
      url: `${baseUrl}${NEW_ARTICLE_BASE_PATH}/${article.slug}`,
      lastModified: lastModified(postDate(article)),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headersList = await headers()
  const host = headersList.get('host') || 'stepswidget.app'
  const protocol = host.includes('localhost') ? 'http' : 'https'
  const baseUrl = `${protocol}://${host}`

  // Dynamic routes (blog posts). A translated post lists both language
  // versions on each entry so the hreflang pair is reciprocal.
  const esBlogPosts = getEsBlogPosts()
  const translatedSlugs = new Set(esBlogPosts.map((post) => post.slug))
  const postLanguages = (slug: string) => ({
    languages: { en: `${baseUrl}/blog/${slug}`, es: `${baseUrl}/es/blog/${slug}` },
  })

  const blogUrls = getBlogPosts().map((post) => ({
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
  const docSectionUrls = getDocTree().map(({ section, docs }) => ({
    url: `${baseUrl}/docs/${section.slug}`,
    // A section is as fresh as its most recently edited page.
    lastModified: new Date(
      `${docs
        .map((doc) => doc.updated)
        .sort()
        .at(-1)}T00:00:00Z`
    ),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const docUrls = getDocs().map((doc) => ({
    url: `${baseUrl}${docPath(doc)}`,
    lastModified: new Date(`${doc.updated}T00:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  // Static routes
  const staticUrls = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1.0,
      alternates: { languages: { en: baseUrl, es: `${baseUrl}/es` } },
    },
    {
      url: `${baseUrl}/es`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      alternates: { languages: { en: baseUrl, es: `${baseUrl}/es` } },
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/step-goal-calculator`,
      lastModified: new Date('2026-11-06T00:00:00Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
      alternates: { languages: { en: `${baseUrl}/blog`, es: `${baseUrl}/es/blog` } },
    },
    {
      url: `${baseUrl}/es/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
      alternates: { languages: { en: `${baseUrl}/blog`, es: `${baseUrl}/es/blog` } },
    },
    {
      url: `${baseUrl}/media`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/docs`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },

    {
      url: `${baseUrl}${BLOG_BASE_PATH}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}${NEW_ARTICLE_BASE_PATH}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
  ]

  return [...staticUrls, ...docSectionUrls, ...docUrls, ...blogUrls, ...esBlogUrls, ...(await articleUrls(baseUrl))]
}
