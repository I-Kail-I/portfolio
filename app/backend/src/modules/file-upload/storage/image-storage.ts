import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { isProduction } from '@/utils/check-env';

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

const IMAGE_EXTENSIONS: Record<(typeof IMAGE_MIME_TYPES)[number], string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? 'uploads/images';

export interface MulterFile {
  originalname: string;
  mimetype: string;
  size: number;
  filename: string;
  /** Local filesystem path. Only set by the development (disk) storage. */
  path?: string;
  /** In-memory contents. Only set by the production (S3) storage. */
  buffer?: Buffer;
}

interface ImageFileInfo {
  filename: string;
  size: number;
  path?: string;
  buffer?: Buffer;
}

const buildFilename = (mimetype: string): string => {
  const extension = IMAGE_EXTENSIONS[mimetype as (typeof IMAGE_MIME_TYPES)[number]];
  if (!extension) {
    throw new BadRequestException('Unsupported image type');
  }
  return `${randomUUID()}${extension}`;
};

/** Development: write uploads straight to the local `uploads` folder. */
const diskImageStorage = {
  async _handleFile(
    _req: never,
    file: { mimetype: string; originalname: string; stream: NodeJS.ReadableStream },
    callback: (error: Error | null, info?: ImageFileInfo) => void,
  ): Promise<void> {
    let filename: string;
    try {
      filename = buildFilename(file.mimetype);
    } catch (error) {
      callback(error as Error);
      return;
    }

    const destination = join(process.cwd(), UPLOAD_DIR);
    const filePath = join(UPLOAD_DIR, filename);

    try {
      await mkdir(destination, { recursive: true });
    } catch (error) {
      callback(error as Error);
      return;
    }

    const writeStream = createWriteStream(filePath);
    file.stream.pipe(writeStream);

    writeStream.on('error', (error) => callback(error));
    writeStream.on('finish', () =>
      callback(null, { filename, path: filePath, size: writeStream.bytesWritten }),
    );
  },

  _removeFile(_req: never, file: { path?: string }, callback: (error: Error | null) => void): void {
    const filePath = file.path;
    if (filePath) {
      import('node:fs').then(({ unlink }) => unlink(filePath, () => callback(null)));
    } else {
      callback(null);
    }
  },
};

/** Production: buffer the upload so it can be pushed to S3-compatible storage. */
const memoryImageStorage = {
  _handleFile(
    _req: never,
    file: { mimetype: string; originalname: string; stream: NodeJS.ReadableStream },
    callback: (error: Error | null, info?: ImageFileInfo) => void,
  ): void {
    let filename: string;
    try {
      filename = buildFilename(file.mimetype);
    } catch (error) {
      callback(error as Error);
      return;
    }

    const chunks: Buffer[] = [];
    file.stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    file.stream.on('error', (error) => callback(error));
    file.stream.on('end', () => {
      const buffer = Buffer.concat(chunks);
      callback(null, { filename, buffer, size: buffer.length });
    });
  },

  _removeFile(_req: never, _file: unknown, callback: (error: Error | null) => void): void {
    // Nothing to clean up: the buffer lives only for the duration of the request.
    callback(null);
  },
};

export const imageMulterOptions: MulterOptions = {
  storage: isProduction ? memoryImageStorage : diskImageStorage,
  // Limit file size to 5MB and 1 file only
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (
    _req: never,
    file: { mimetype: string },
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (IMAGE_MIME_TYPES.includes(file.mimetype as (typeof IMAGE_MIME_TYPES)[number])) {
      callback(null, true);
      return;
    }
    callback(new BadRequestException('Only JPEG, PNG and WebP images are allowed'), false);
  },
};
