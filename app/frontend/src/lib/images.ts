import { publicApiBaseUrl } from './api';

/**
 * Public URL for an uploaded image record.
 *
 * @remarks
 * Points at `GET /file-upload/:id` on the backend. The backend streams the
 * image bytes (from local disk in development, from S3-compatible storage in
 * production), so this URL can be loaded directly by the browser.
 */
export function imageFileUrl(id: string): string {
  return `${publicApiBaseUrl}/file-upload/${encodeURIComponent(id)}`;
}
