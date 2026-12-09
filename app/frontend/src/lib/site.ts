const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

/**
 * Public origin of the frontend, used for canonical URLs in `robots.txt` and
 * `sitemap.xml`.
 *
 * @remarks
 * Prefers `NEXT_PUBLIC_SITE_URL` (or `SITE_URL`), then Vercel's production /
 * deployment URL, then local development.
 */
const resolveSiteUrl = (): string => {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (configured) {
    return trimTrailingSlash(configured);
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return 'http://localhost:3000';
};

export const siteUrl = resolveSiteUrl();

/** Matches the slugs used by the work/blog cards and detail routes. */
export const slugify = (value: string): string => value.toLowerCase().split(' ').join('-');
