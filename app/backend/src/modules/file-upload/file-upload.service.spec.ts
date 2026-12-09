import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { describe, expect, it, beforeEach, jest, type Mock } from 'bun:test';
import { PrismaService } from '@/lib/prisma/prisma.service';
import { RedisService } from '@/lib/redis/redis.service';
import { ImageStatus } from '@/generated/prisma/enums';
import { FileUploadService } from './file-upload.service';

const asMock = <T extends (...args: any[]) => any>(fn: unknown): Mock<T> => fn as Mock<T>;

const mockPrisma = {
  image: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockRedis = {
  del: jest.fn().mockResolvedValue(1),
};

function createMockImage() {
  return {
    id: '1',
    file_path: 'uploads/images/abc.jpg',
    file_name: 'abc.jpg',
    mime_type: 'image/jpeg',
    status: ImageStatus.active,
    created_at: new Date(),
  };
}

describe('FileUploadService', () => {
  let service: FileUploadService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileUploadService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
      ],
    }).compile();

    service = module.get<FileUploadService>(FileUploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createUpload', () => {
    it('rejects unsupported content types before accessing S3', async () => {
      await expect(service.createUpload('text/plain', 100)).rejects.toThrow(BadRequestException);
      expect(asMock(mockPrisma.image.create)).not.toHaveBeenCalled();
    });

    it('rejects invalid or oversized images', async () => {
      await expect(service.createUpload('image/jpeg', 0)).rejects.toThrow(BadRequestException);
      await expect(service.createUpload('image/jpeg', 5 * 1024 * 1024 + 1)).rejects.toThrow(
        BadRequestException,
      );
      expect(asMock(mockPrisma.image.create)).not.toHaveBeenCalled();
    });
  });

  describe('getImage', () => {
    it('returns the image when found', async () => {
      const image = createMockImage();
      asMock(mockPrisma.image.findUnique).mockResolvedValue(image);

      await expect(service.getImage(image.id)).resolves.toEqual(image);
      expect(asMock(mockPrisma.image.findUnique)).toHaveBeenCalledWith({
        where: { id: image.id },
      });
    });

    it('throws NotFoundException when the image is not found', async () => {
      asMock(mockPrisma.image.findUnique).mockResolvedValue(null);

      await expect(service.getImage('nope')).rejects.toThrow(NotFoundException);
    });
  });
});
