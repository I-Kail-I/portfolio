import { Body, Controller, Get, Param, Post, Redirect, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiParam } from '@nestjs/swagger';
import { FileUploadService } from './file-upload.service';
import { CreateImageUploadDto } from './dto/create-image-upload.dto';
import { PassportSessionGuard } from '../auth/passport-session.guard';

@Controller('file-upload')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @UseGuards(PassportSessionGuard)
  @ApiOkResponse({ description: 'Short-lived S3 upload URL and pending image record' })
  @Post('upload')
  createUpload(@Body() body: CreateImageUploadDto) {
    return this.fileUploadService.createUpload(body.contentType, body.size);
  }

  @UseGuards(PassportSessionGuard)
  @ApiOkResponse({ description: 'Image upload verified and activated' })
  @Post(':id/complete')
  completeUpload(@Param('id') id: string) {
    return this.fileUploadService.completeUpload(id);
  }

  @ApiParam({ name: 'id', type: String, description: 'Image ID' })
  @ApiOkResponse({ description: 'Redirects to the S3 image object' })
  @Get(':id')
  @Redirect()
  async getImage(@Param('id') id: string) {
    const image = await this.fileUploadService.getImage(id);
    const url = await this.fileUploadService.createDownloadUrl(image.file_path);
    return { url, statusCode: 302 };
  }
}
