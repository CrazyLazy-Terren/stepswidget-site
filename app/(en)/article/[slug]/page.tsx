import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContentShell } from '../../../content-shell';
import { defaultOgImages, siteName } from '../../../shared-metadata';
import {
  JsonLd,
  absoluteUrl,
  applicationSchema,
  breadcrumbSchema,
  organizationSchema,
  webPageSchema,
  websiteSchema,
} from '../../../structured-data';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleJsonLd } from '../components/ArticleJsonLd';
import { TagList } from '../components/TagList';
import { BLOG_BASE_PATH } from '../constants';
import { formatDate } from '../format';
import { blog } from '../lib/blog-client';
import { articleSchema, clampDescription, normalizeArticleHtml } from '../seo';
import '../blog-content.css';

// Rendered per request: articles change in BabyLoveGrowth, not at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await blog.getArticleBySlug(slug);
  if (!article) {
    return {};
  }
  // Relative, so it resolves against metadataBase even when NEXT_PUBLIC_SITE_URL is unset.
  const canonical = `${BLOG_BASE_PATH}/${article.slug}`;
  const description = clampDescription(article.meta_description);
  const images = article.hero_image_url ? [{ url: article.hero_image_url, alt: article.title }] : defaultOgImages;
  const keywords = [article.seedKeyword, ...article.keywords].filter((k): k is string => Boolean(k));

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
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    blog.getArticleBySlug(slug),
    blog.getAllArticles().catch(() => []),
  ]);
  if (!article || !article.published) {
    notFound();
  }

  const path = `${BLOG_BASE_PATH}/${article.slug}`;
  const url = absoluteUrl(path);
  const relatedArticles = allArticles.filter((candidate) => candidate.slug !== article.slug).slice(0, 3);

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
          article.jsonLd ??
          articleSchema({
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
      </article>
    </ContentShell>
  );
}
