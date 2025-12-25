import { Body, Controller, Post } from '@nestjs/common';
import { StorageService } from './storage.service';

@Controller('storage')
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('presign')
  async presign(@Body() body: any) {
    const { contentType, sizeBytes } = body;
    if (!contentType || !sizeBytes) return { error: 'missing_params' };
    try {
      const { url, key } = await this.storage.presignUpload(contentType, sizeBytes);
      return { url, key };
    } catch (err: any) {
      return { error: err.message || 'presign_error' };
    }
  }
}
