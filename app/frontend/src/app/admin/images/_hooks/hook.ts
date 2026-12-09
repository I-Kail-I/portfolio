import { axiosInstance } from '@/lib/axios';
import { ImageListSchema, ImageSchema, type Image } from '../images.dto';

export async function uploadImage(file: File): Promise<Image> {
  const { data } = await axiosInstance.post('/file-upload/upload', {
    contentType: file.type,
    size: file.size,
  });

  const uploadResponse = await fetch(data.uploadUrl as string, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!uploadResponse.ok) {
    throw new Error(`S3 upload failed with status ${uploadResponse.status}`);
  }

  const completed = await axiosInstance.post(`/file-upload/${data.image.id}/complete`);
  return ImageSchema.parse(completed.data);
}

export async function fetchGalleryImages(): Promise<Image[]> {
  const response = await axiosInstance.get('/image');

  return ImageListSchema.parse(response.data);
}

export async function deleteGalleryImage(id: string): Promise<Image> {
  const response = await axiosInstance.delete(`/image/${id}`);

  return ImageSchema.parse(response.data);
}
