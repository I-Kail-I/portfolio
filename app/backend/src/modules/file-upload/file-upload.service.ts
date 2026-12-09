import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/lib/prisma/prisma.service';
import { RedisService } from '@/lib/redis/redis.service';
import { ALL_IMAGE_CACHE_KEY } from '../image/image.service';
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE, createImageFilename } from './storage/image-storage';
import {
  createImageDownloadUrl,
  createImageUploadUrl,
  getImageObjectMetadata,
  imageObjectKey,
} from './storage/s3-storage';

@Injectable()
export class FileUploadService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async createUpload(contentType: string, size: number) {
    if (!IMAGE_MIME_TYPES.includes(contentType as (typeof IMAGE_MIME_TYPES)[number])) {
      throw new BadRequestException('Only JPEG, PNG and WebP images are allowed');
    }
    if (!Number.isInteger(size) || size < 1 || size > MAX_IMAGE_SIZE) {
      throw new BadRequestException('Image size must be between 1 byte and 5MB');
    }

    const filename = createImageFilename(contentType);
    const filePath = imageObjectKey(filename);
    const uploadUrl = await createImageUploadUrl(filePath, contentType);
    const image = await this.prisma.image.create({
      data: {
        file_path: filePath,
        file_name: filename,
        mime_type: contentType,
        status: 'pending',
        created_at: new Date(),
      },
    });

    return { image, uploadUrl };
  }

  async completeUpload(id: string) {
    const image = await this.getImage(id);
    const stored = await getImageObjectMetadata(image.file_path);
    if (!stored) {
      throw new BadRequestException('Uploaded image was not found in S3');
    }
    if (
      !stored.contentLength ||
      stored.contentLength > MAX_IMAGE_SIZE ||
      stored.contentType !== image.mime_type
    ) {
      throw new BadRequestException('Uploaded image does not match the expected file constraints');
    }

    const activatedImage = await this.prisma.image.update({
      where: { id },
      data: { status: 'active' },
    });
    await this.redis.del(ALL_IMAGE_CACHE_KEY).catch(() => undefined);
    return activatedImage;
  }

  async getImage(id: string) {
    const image = await this.prisma.image.findUnique({ where: { id } });
    if (!image) {
      throw new NotFoundException('Image not found');
    }
    return image;
  }

  createDownloadUrl(key: string): Promise<string> {
    return createImageDownloadUrl(key);
  }
}
