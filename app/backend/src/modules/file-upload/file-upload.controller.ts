import { createReadStream, existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOkResponse } from '@nestjs/swagger';
import { isProduction } from '@/utils/check-env';
import { FileUploadService } from './file-upload.service';
import { imageMulterOptions, type MulterFile, UPLOAD_DIR } from './storage/image-storage';
import { getImageObject } from './storage/s3-storage';
import { PassportSessionGuard } from '../auth/passport-session.guard';

@Controller('file-upload')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @UseGuards(PassportSessionGuard)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOkResponse({ description: 'Image uploaded successfully' })
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  uploadImage(@UploadedFile() file: MulterFile) {
    return this.fileUploadService.saveImage(file);
  }

  @ApiOkResponse({ description: 'Image file' })
  @Get(':id')
  async getImage(@Param('id') id: string) {
    const image = await this.fileUploadService.getImage(id);

    // Production: read the object from S3-compatible storage and stream it back.
    if (isProduction) {
      const stored = await getImageObject(image.file_path);
      if (!stored) {
        throw new NotFoundException('Image file not found');
      }
      return new StreamableFile(stored.buffer, {
        type: stored.contentType ?? image.mime_type,
        disposition: `inline; filename="${image.file_name}"`,
      });
    }

    // Development: serve the file straight from the local uploads folder.
    const filePath = join(process.cwd(), UPLOAD_DIR, image.file_name);
    if (!existsSync(filePath)) {
      throw new NotFoundException('Image file not found');
    }
    return new StreamableFile(createReadStream(filePath), {
      type: image.mime_type,
      disposition: `inline; filename="${image.file_name}"`,
    });
  }
}
