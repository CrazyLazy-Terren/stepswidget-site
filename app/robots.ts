import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { siteUrl } from './shared-metadata'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headersList = await headers()
  const requestHost = (headersList.get('x-forwarded-host') ?? headersList.get('host') ?? '').toLowerCase().split(':')[0]

  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || siteUrl
  const prodHost = new URL(canonicalUrl).host.toLowerCase().replace(/^www\./, '')
  const normalizedRequestHost = requestHost.replace(/^www\./, '')

  const isVercelPreview = Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production')
  const isProduction = !isVercelPreview && (!normalizedRequestHost || normalizedRequestHost === prodHost)

  if (!isProduction) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
      {
        // Named explicitly so AI crawler access is unambiguous rather than
        // merely implied by the wildcard rule above. Retrieval bots
        // (OAI-SearchBot, ChatGPT-User, PerplexityBot) are what put the site
        // into AI answers; the training bots build long-term brand recall.
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-User',
          'Claude-SearchBot',
          'PerplexityBot',
          'Perplexity-User',
          'Google-Extended',
          'Applebot',
          'Applebot-Extended',
          'Bingbot',
          'Amazonbot',
          'meta-externalagent',
          'cohere-ai',
        ],
        allow: '/',
      },
    ],
    sitemap: [`${siteUrl}/sitemap.xml`, `${siteUrl}/article/sitemap.xml`],
  }
}
