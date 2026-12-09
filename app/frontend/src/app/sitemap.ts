/** biome-ignore-all lint/style/noDefaultExport: Next.js metadata routes require a default export. */
import type { MetadataRoute } from 'next';
import { BlogListSchema } from '@/app/(user)/blog/blog.dto';
import { WorkListSchema } from '@/app/(user)/work/work.dto';
import { serverApiBaseUrl } from '@/lib/api';
import { siteUrl, slugify } from '@/lib/site';

export const revalidate = 3600;

const REQUEST_TIMEOUT_MS = 5000;

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
  { url: `${siteUrl}/work`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${siteUrl}/service`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.5 },
];

async function fetchList(path: string): Promise<unknown> {
  try {
    const response = await fetch(`${serverApiBaseUrl}${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as unknown;
  } catch {
    // Keep the static routes when the API is unreachable (e.g. during a build).
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [...STATIC_ROUTES];

  const [worksPayload, blogsPayload] = await Promise.all([fetchList('/work'), fetchList('/blog')]);

  const works = WorkListSchema.safeParse(worksPayload);
  if (works.success) {
    for (const work of works.data) {
      entries.push({
        url: `${siteUrl}/work/${encodeURIComponent(slugify(work.name))}`,
        lastModified: new Date(work.updated_at),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  const blogs = BlogListSchema.safeParse(blogsPayload);
  if (blogs.success) {
    for (const blog of blogs.data) {
      entries.push({
        url: `${siteUrl}/blog/${encodeURIComponent(slugify(blog.title))}`,
        lastModified: new Date(blog.updated_at),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
