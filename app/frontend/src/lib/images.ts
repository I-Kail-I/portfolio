import { publicApiBaseUrl } from './api';

/**
 * Public URL for an uploaded image record.
 *
 * @remarks
 * Points at `GET /file-upload/:id` on the backend. The backend redirects to a
 * short-lived signed S3 URL, so the browser downloads the image directly from
 * object storage.
 */
export function imageFileUrl(id: string): string {
  return `${publicApiBaseUrl}/file-upload/${encodeURIComponent(id)}`;
}
