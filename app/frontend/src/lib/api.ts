const DEFAULT_API_URL = 'http://localhost:8000/api';

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

/**
 * Server-to-server base URL, used by server components and route handlers.
 * Comes from `API_URL`.
 */
export const serverApiBaseUrl = trimTrailingSlash(process.env.API_URL || DEFAULT_API_URL);

/**
 * Browser-facing base URL, used by client components.
 *
 * @remarks
 * There is no Next.js reverse proxy, so this must be the absolute URL of the
 * backend (including the `/api` prefix), e.g. `https://api.example.com/api`.
 * Comes from `NEXT_PUBLIC_API_PREFIX` (inlined at build time).
 */
export const publicApiBaseUrl = trimTrailingSlash(
  process.env.NEXT_PUBLIC_API_PREFIX || DEFAULT_API_URL,
);

/** Picks the right base URL for the current runtime. */
export const getApiBaseUrl = (): string =>
  typeof window === 'undefined' ? serverApiBaseUrl : publicApiBaseUrl;
