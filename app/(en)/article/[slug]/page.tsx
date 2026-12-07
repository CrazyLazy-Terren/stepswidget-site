import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContentShell } from '../../../content-shell';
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
  return {
    title: article.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      title: article.title,
      description,
      url: canonical,
      images: article.hero_image_url ? [{ url: article.hero_image_url }] : undefined,
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await blog.getArticleBySlug(slug);
  if (!article || !article.published) {
    notFound();
  }

  return (
    <ContentShell eyebrow="Article" title={article.title} description={article.meta_description}>
      <ArticleJsonLd
        data={
          article.jsonLd ??
          articleSchema({
            path: `${BLOG_BASE_PATH}/${article.slug}`,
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
      </article>
    </ContentShell>
  );
}
