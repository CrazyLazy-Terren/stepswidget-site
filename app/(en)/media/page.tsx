import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentShell } from '../../content-shell';
import { BLOG_BASE_PATH } from '../article/constants';
import { formatDate } from '../article/format';
import { blog } from '../article/lib/blog-client';

// Rendered per request: external author articles change outside the build.
export const dynamic = 'force-dynamic';

const title = 'Guest Articles on Walking and Step Tracking - Steps Widget';
const description =
  'Walking and step-tracking articles from external contributors published on Steps Widget, collected in one place for easy browsing.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/media' },
  // Without its own, the page inherits the home page's og:url.
  openGraph: { title, description, url: '/media', type: 'website' },
};

type MediaItem = {
  key: string;
  title: string;
  href: string;
  date: string;
  description?: string;
};

async function loadArticles(): Promise<{ items: MediaItem[]; failed: boolean }> {
  try {
    const items = (await blog.getAllArticles()).map((article) => ({
      key: `article-${article.id}`,
      title: article.title,
      href: `${BLOG_BASE_PATH}/${article.slug}`,
      date: article.published_at,
      description: article.meta_description,
    }));
    return { items, failed: false };
  } catch (error) {
    console.error('[media] could not load articles', error instanceof Error ? error.message : String(error));
    return { items: [], failed: true };
  }
}

export default async function MediaPage() {
  const { items, failed } = await loadArticles();

  return (
    <ContentShell eyebrow="Steps Widget" title={title} description={description}>
      <section id="articles" className="scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-[color:var(--border)] pb-4">
          <h2 className="text-2xl font-semibold tracking-[-0.01em] text-[var(--text-strong)]">
            Articles <span className="text-base font-normal text-[var(--text-subtle)]">({items.length})</span>
          </h2>
          <Link href={BLOG_BASE_PATH} className="shrink-0 text-sm text-[var(--text-muted)] transition hover:text-[var(--text-strong)]">
            View all
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="py-6 text-[var(--text-muted)]">
            {failed ? 'These articles could not be loaded right now.' : 'No articles have been published yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-[color:var(--border)]">
            {items.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="group flex flex-col gap-1 py-5 sm:flex-row sm:gap-8">
                  <time dateTime={item.date} className="shrink-0 pt-1 text-xs font-medium text-[var(--text-subtle)] sm:w-36">
                    {formatDate(item.date)}
                  </time>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-[var(--text-strong)] transition group-hover:text-[var(--text-muted)]">
                      {item.title}
                    </h3>
                    {item.description ? (
                      <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">{item.description}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ContentShell>
  );
}
