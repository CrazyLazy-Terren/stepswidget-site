import { BLOG_BASE_PATH } from './(en)/article/constants'
import { blog } from './(en)/article/lib/blog-client'
import { getBlogPosts } from './(en)/blog/posts'
import { docPath, getDocs } from './(en)/docs/docs'
import type { SearchIndexItem } from './search-index'

export async function getSearchIndex(): Promise<SearchIndexItem[]> {
  const docs: SearchIndexItem[] = getDocs().map((doc) => ({
    id: `doc-${doc.section.slug}-${doc.slug}`,
    type: 'doc',
    title: doc.title,
    url: docPath(doc),
    category: doc.section.title,
    description: doc.description,
    keywords: doc.keywords,
    updated: doc.updated,
  }))

  const blogPosts: SearchIndexItem[] = getBlogPosts().map((post) => ({
    id: `blog-${post.slug}`,
    type: 'blog',
    title: post.title,
    url: `/blog/${post.slug}`,
    category: post.category,
    description: post.description,
    keywords: post.keywords,
    updated: post.updated ?? post.date,
  }))

  const externalArticles: SearchIndexItem[] = (
    await blog.getAllArticles().catch((error) => {
      console.error('[search] BabyLoveGrowth articles unavailable', error)
      return []
    })
  ).map((article) => ({
    id: `article-${article.slug}`,
    type: 'blog',
    title: article.title,
    url: `${BLOG_BASE_PATH}/${article.slug}`,
    category: 'Articles',
    description: article.meta_description || article.excerpt || '',
    keywords: [article.seedKeyword, ...article.keywords].filter((k): k is string => Boolean(k)),
    updated: article.updated_at || article.published_at,
  }))

  return [...docs, ...blogPosts, ...externalArticles]
}
