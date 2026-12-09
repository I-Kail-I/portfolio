import { randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? 'uploads/images';

const IMAGE_EXTENSIONS: Record<(typeof IMAGE_MIME_TYPES)[number], string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function createImageFilename(mimetype: string): string {
  const extension = IMAGE_EXTENSIONS[mimetype as (typeof IMAGE_MIME_TYPES)[number]];
  if (!extension) {
    throw new BadRequestException('Only JPEG, PNG and WebP images are allowed');
  }
  return `${randomUUID()}${extension}`;
}
