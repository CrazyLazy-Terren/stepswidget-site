import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AppStoreButton } from '../../../app-store-button'
import { ArrowLink, ArrowRight } from '../../../arrow'
import { ContentShell } from '../../../content-shell'
import { defaultOgImages, siteName } from '../../../shared-metadata'
import { JsonLd, absoluteUrl, applicationSchema, breadcrumbSchema, organizationSchema, webPageSchema, websiteSchema } from '../../../structured-data'
import { getBlogPosts } from '../../blog/posts'
import { ArticleCard } from '../components/ArticleCard'
import { ArticleJsonLd } from '../components/ArticleJsonLd'
import { TagList } from '../components/TagList'
import { BLOG_BASE_PATH } from '../constants'
import { formatDate } from '../format'
import { blog } from '../lib/blog-client'
import { articleSchema, clampDescription, getRelatedArticles, getRelatedBlogGuides, normalizeArticleHtml, normalizeArticleJsonLd } from '../seo'
import '../blog-content.css'

// Rendered per request: articles change in BabyLoveGrowth, not at build time.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = await blog.getArticleBySlug(slug)
  if (!article) {
    return {}
  }
  // Relative, so it resolves against metadataBase even when NEXT_PUBLIC_SITE_URL is unset.
  const canonical = `${BLOG_BASE_PATH}/${article.slug}`
  const description = clampDescription(article.meta_description)
  const images = article.hero_image_url ? [{ url: article.hero_image_url, alt: article.title }] : defaultOgImages
  const keywords = [article.seedKeyword, ...article.keywords].filter((k): k is string => Boolean(k))

  return {
    title: article.title,
    description,
    keywords,
    robots: { index: true, follow: true },
    alternates: { canonical },
    openGraph: {
      type: 'article',
      title: article.title,
      description,
      url: canonical,
      siteName,
      images,
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      tags: keywords,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description,
      images,
    },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [article, allArticles] = await Promise.all([blog.getArticleBySlug(slug), blog.getAllArticles().catch(() => [])])
  if (!article || !article.published) {
    notFound()
  }

  const path = `${BLOG_BASE_PATH}/${article.slug}`
  const url = absoluteUrl(path)
  const relatedArticles = getRelatedArticles(article, allArticles, 3)
  const relatedGuides = getRelatedBlogGuides(article, getBlogPosts(), 3)

  return (
    <ContentShell eyebrow="Article" title={article.title} description={article.meta_description}>
      <JsonLd
        id={`schema-article-graph-${article.slug}`}
        data={[
          organizationSchema(),
          websiteSchema(),
          applicationSchema(),
          webPageSchema({ url, name: article.title, description: article.meta_description }),
          breadcrumbSchema(
            [
              { name: 'Home', path: '/' },
              { name: 'Articles', path: BLOG_BASE_PATH },
              { name: article.title, path },
            ],
            `${url}#breadcrumb`
          ),
        ]}
      />
      <ArticleJsonLd
        data={
          article.jsonLd
            ? normalizeArticleJsonLd(article.jsonLd, { path })
            : articleSchema({
                path,
                title: article.title,
                description: article.meta_description,
                image: article.hero_image_url || undefined,
                publishedAt: article.published_at,
                updatedAt: article.updated_at,
              })
        }
      />
      <ArticleJsonLd data={article.faqJsonLd} />

      <article className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-subtle)]">
          <Link href={BLOG_BASE_PATH} className="font-medium text-[var(--text-muted)] transition hover:text-[var(--text-strong)]">
            ← All articles
          </Link>
          <span aria-hidden="true">·</span>
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
        </div>

        <div className="blog-content mt-8" dangerouslySetInnerHTML={{ __html: normalizeArticleHtml(article.content_html) }} />

        <footer className="mt-12 border-t border-[color:var(--border)] pt-6">
          <TagList keywords={[article.seedKeyword ?? '', ...article.keywords]} />
        </footer>

        {relatedGuides.length > 0 && (
          <section className="mt-12 border-t border-[color:var(--border)] pt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-color)]">Related guides</h2>
              <Link href="/blog" className="text-sm font-medium text-[var(--text-muted)] transition hover:text-[var(--text-strong)]">
                All guides →
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group grid h-full grid-rows-[auto_minmax(0,1fr)_auto] rounded-lg border border-[color:var(--border)] bg-[var(--surface-1)] p-6 transition hover:border-[color:var(--border-strong)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-color)]">{guide.category}</p>
                  <h3 className="mt-4 text-lg font-semibold leading-6 tracking-[-0.01em] text-[var(--text-strong)]">{guide.title}</h3>
                  <div className="flex items-center justify-between gap-3 pt-6 text-sm text-[var(--text-subtle)]">
                    <span>{guide.readingTime}</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-color)] transition group-hover:translate-x-1">
                      Read <ArrowRight className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {relatedArticles.length > 0 && (
          <section className="mt-12 border-t border-[color:var(--border)] pt-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-color)]">More articles</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {relatedArticles.map((related) => (
                <ArticleCard key={related.id} article={related} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10 rounded-lg border border-[color:var(--border)] bg-[var(--surface-1)] p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-color)]">Try Steps Widget</p>
          <p className="mt-3 max-w-2xl leading-7 text-[var(--text-muted)]">
            Keep your daily Apple Health steps visible on your Home Screen, Lock Screen, and Apple Watch — with private, on-device nudges only when your day is heading short.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <AppStoreButton />
            <ArrowLink href="/tools/step-goal-calculator" className="font-semibold text-[var(--text-strong)] transition hover:text-[var(--accent-color)]">
              Calculate your daily step goal
            </ArrowLink>
          </div>
        </section>
      </article>
    </ContentShell>
  )
}
