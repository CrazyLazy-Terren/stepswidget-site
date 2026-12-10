import type { Metadata } from 'next';
import { ContentShell } from '../../content-shell';
import { defaultOgImages, siteName } from '../../shared-metadata';
import { JsonLd, absoluteUrl, applicationSchema, breadcrumbSchema, organizationSchema, websiteId, websiteSchema } from '../../structured-data';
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
  const fullTitle = `${title} - Steps Widget`;
  // Each page of the list is its own canonical; page 2+ hold different articles.
  const canonical = pageHref(BLOG_BASE_PATH, page);
  return {
    title: fullTitle,
    description,
    robots: { index: true, follow: true },
    alternates: { canonical },
    openGraph: { title: fullTitle, description, url: canonical, siteName, type: 'website', images: defaultOgImages },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: defaultOgImages },
  };
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const articles = await blog.getAllArticles().catch((error) => {
    console.error('[article] BabyLoveGrowth articles unavailable', error);
    return [];
  });
  const currentPage = parsePage(page);
  const { items, info } = paginate(articles, currentPage);
  const pageUrl = absoluteUrl(pageHref(BLOG_BASE_PATH, currentPage));

  const itemListSchema = {
    '@type': 'ItemList',
    '@id': `${pageUrl}#articlelist`,
    name: 'Walking and Step Tracking Articles',
    numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: items.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(`${BLOG_BASE_PATH}/${article.slug}`),
      name: article.title,
    })),
  };

  const collectionPageSchema = {
    '@type': 'CollectionPage',
    '@id': pageUrl,
    url: pageUrl,
    name: 'Walking and Step Tracking Articles - Steps Widget',
    description,
    inLanguage: 'en-US',
    isPartOf: { '@id': websiteId },
    breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
    mainEntity: { '@id': `${pageUrl}#articlelist` },
  };

  return (
    <ContentShell eyebrow="Steps Widget" title={SITE_NAME} description="Latest articles, guides, and updates.">
      <JsonLd
        id="schema-articles-index"
        data={[
          organizationSchema(),
          websiteSchema(),
          applicationSchema(),
          collectionPageSchema,
          itemListSchema,
          breadcrumbSchema(
            [
              { name: 'Home', path: '/' },
              { name: 'Articles', path: BLOG_BASE_PATH },
            ],
            `${pageUrl}#breadcrumb`
          ),
        ]}
      />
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
