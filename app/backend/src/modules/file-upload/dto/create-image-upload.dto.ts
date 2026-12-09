import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { MAX_IMAGE_SIZE } from '../storage/image-storage';

export class CreateImageUploadDto {
  @ApiProperty({ example: 'image/jpeg' })
  @IsString()
  contentType!: string;

  @ApiProperty({ example: 123456, maximum: MAX_IMAGE_SIZE })
  @IsInt()
  @Min(1)
  @Max(MAX_IMAGE_SIZE)
  size!: number;
}
