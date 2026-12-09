import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { UPLOAD_DIR } from './image-storage';

interface S3StorageConfig {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  bucket: string;
  sessionToken?: string;
}

export interface StoredImage {
  buffer: Buffer;
  contentType?: string;
}

let client: S3Client | undefined;
let bucketName: string | undefined;

const isHttpUrl = (value: string): boolean => /^https?:\/\//i.test(value);

/** Normalizes a path/filename into a forward-slash S3 object key. */
export function toObjectKey(path: string): string {
  return path.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '').replace(/\/+/g, '/');
}

export function imageObjectKey(filename: string): string {
  return toObjectKey(`${UPLOAD_DIR}/${filename}`);
}

function buildConfig(): S3StorageConfig {
  return {
    endpoint: process.env.AWS_ENDPOINT_URL_S3 ?? '',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
    region: process.env.AWS_REGION ?? '',
    bucket: process.env.S3_BUCKET ?? '',
    sessionToken: process.env.AWS_SESSION_TOKEN,
  };
}

function missingConfigKeys(config: S3StorageConfig): (keyof S3StorageConfig)[] {
  return (Object.keys(config) as (keyof S3StorageConfig)[]).filter(
    (key) => key !== 'sessionToken' && !config[key],
  );
}

function readConfig(): S3StorageConfig {
  const config = buildConfig();
  const missing = missingConfigKeys(config);
  if (missing.length > 0) {
    throw new Error(`S3 storage is not configured. Missing: ${missing.join(', ')}`);
  }

  return config;
}

/** Lists the S3 env vars that are still missing (empty means fully configured). */
export function getMissingS3Config(): string[] {
  return missingConfigKeys(buildConfig());
}

/**
 * S3-compatible providers (Neon, MinIO, R2, Supabase, …) generally require
 * path-style addressing. Set `S3_FORCE_PATH_STYLE=false` to opt out.
 */
function usePathStyle(): boolean {
  return process.env.S3_FORCE_PATH_STYLE?.toLowerCase() !== 'false';
}

function getClient(): S3Client {
  if (!client) {
    const config = readConfig();
    bucketName = config.bucket;
    client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: usePathStyle(),
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
        ...(config.sessionToken ? { sessionToken: config.sessionToken } : {}),
      },
    });
  }
  return client;
}

function getBucket(): string {
  if (!bucketName) {
    getClient();
  }
  return bucketName as string;
}

const isNotFoundError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const candidate = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return candidate.name === 'NoSuchKey' || candidate.$metadata?.httpStatusCode === 404;
};

/** Uploads an image buffer and returns its object key. */
export async function uploadImageBuffer(
  buffer: Buffer,
  filename: string,
  mimetype: string,
): Promise<{ key: string }> {
  const key = imageObjectKey(filename);
  await getClient().send(
    new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      Body: buffer,
      ContentType: mimetype,
    }),
  );
  return { key };
}

/** Reads an image object back. Returns null when the key does not exist. */
export async function getImageObject(key: string): Promise<StoredImage | null> {
  try {
    const result = await getClient().send(
      new GetObjectCommand({ Bucket: getBucket(), Key: toObjectKey(key) }),
    );
    if (!result.Body) {
      return null;
    }
    const bytes = await result.Body.transformToByteArray();
    return { buffer: Buffer.from(bytes), contentType: result.ContentType };
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

/** Deletes an image object. Missing objects are ignored. */
export async function deleteImageObject(key: string): Promise<void> {
  if (isHttpUrl(key)) {
    return;
  }
  await getClient()
    .send(new DeleteObjectCommand({ Bucket: getBucket(), Key: toObjectKey(key) }))
    .catch(() => undefined);
}
