import { Test, TestingModule } from '@nestjs/testing';
import { describe, expect, it, beforeEach, afterEach, jest, type Mock } from 'bun:test';
import { ImageStatus } from '@/generated/prisma/enums';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';
import { PassportSessionGuard } from '../auth/passport-session.guard';

const asMock = <T extends (...args: any[]) => any>(fn: unknown): Mock<T> => fn as Mock<T>;

const mockFileUploadService = {
  createUpload: jest.fn(),
  completeUpload: jest.fn(),
  getImage: jest.fn(),
  createDownloadUrl: jest.fn(),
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

describe('FileUploadController', () => {
  let controller: FileUploadController;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileUploadController],
      providers: [{ provide: FileUploadService, useValue: mockFileUploadService }],
    })
      .overrideGuard(PassportSessionGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<FileUploadController>(FileUploadController);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('creates a pending image and returns its S3 upload URL', async () => {
    const body = { contentType: 'image/jpeg', size: 100 };
    const result = { image: createMockImage(), uploadUrl: 'https://storage.example/upload' };
    asMock(mockFileUploadService.createUpload).mockResolvedValue(result);

    await expect(controller.createUpload(body)).resolves.toEqual(result);
    expect(mockFileUploadService.createUpload).toHaveBeenCalledWith(body.contentType, body.size);
  });

  it('completes an upload by image ID', async () => {
    const image = createMockImage();
    asMock(mockFileUploadService.completeUpload).mockResolvedValue(image);

    await expect(controller.completeUpload(image.id)).resolves.toEqual(image);
    expect(mockFileUploadService.completeUpload).toHaveBeenCalledWith(image.id);
  });

  it('redirects image requests to a signed S3 download URL', async () => {
    const image = createMockImage();
    asMock(mockFileUploadService.getImage).mockResolvedValue(image);
    asMock(mockFileUploadService.createDownloadUrl).mockResolvedValue(
      'https://storage.example/image',
    );

    await expect(controller.getImage(image.id)).resolves.toEqual({
      url: 'https://storage.example/image',
      statusCode: 302,
    });
    expect(mockFileUploadService.createDownloadUrl).toHaveBeenCalledWith(image.file_path);
  });
});
