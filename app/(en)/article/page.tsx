import type { Metadata } from 'next';
import { ContentShell } from '../../content-shell';
import { ArticleCard } from './components/ArticleCard';
import { Pagination } from './components/Pagination';
import { BLOG_BASE_PATH, SITE_NAME } from './constants';
import { blog } from './lib/blog-client';
import { pageHref, paginate, parsePage } from './pagination';

// Rendered per request: articles change in BabyLoveGrowth, not at build time.
export const dynamic = 'force-dynamic';

const description =
  'Guides to walking more: daily step goals, Apple Health and Apple Watch step tracking, and iPhone step widgets, with practical tips for everyday movement.';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  const title = page > 1 ? `Walking and Step Tracking Articles, Page ${page}` : 'Walking and Step Tracking Articles';
  // Each page of the list is its own canonical; page 2+ hold different articles.
  const canonical = pageHref(BLOG_BASE_PATH, page);
  return {
    title: `${title} - Steps Widget`,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  };
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const articles = await blog.getAllArticles();
  const { items, info } = paginate(articles, parsePage(page));

  return (
    <ContentShell eyebrow="Steps Widget" title={SITE_NAME} description="Latest articles, guides, and updates.">
      {items.length === 0 ? (
        <p className="text-[var(--text-muted)]">No articles have been published yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      <Pagination basePath={BLOG_BASE_PATH} info={info} />
    </ContentShell>
  );
}
