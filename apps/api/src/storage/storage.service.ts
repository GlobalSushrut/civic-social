import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService {
  private s3: S3Client;
  private bucket: string;

  constructor(private config: ConfigService) {
    this.bucket = this.config.get('S3_BUCKET') || 'civic-media';
    this.s3 = new S3Client({
      endpoint: this.config.get('S3_ENDPOINT') || 'http://localhost:9000',
      region: this.config.get('S3_REGION') || 'us-east-1',
      credentials: {
        accessKeyId: this.config.get('S3_ACCESS_KEY') || 'minio',
        secretAccessKey: this.config.get('S3_SECRET_KEY') || 'minio123',
      },
      forcePathStyle: true,
    });
  }

  async presignUpload(contentType: string, sizeBytes: number): Promise<{ url: string; key: string }> {
    // Policy: max 10MB, images/videos only
    const maxSize = 10 * 1024 * 1024;
    if (sizeBytes > maxSize) throw new Error('file_too_large');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
    if (!allowed.includes(contentType)) throw new Error('invalid_content_type');

    const key = `media/${Date.now()}_${Math.random().toString(36).slice(2)}.${contentType.split('/')[1]}`;
    const command = new PutObjectCommand({ Bucket: this.bucket, Key: key, ContentType: contentType });
    const url = await getSignedUrl(this.s3, command, { expiresIn: 600 });
    return { url, key };
  }

  getPublicUrl(key: string): string {
    const endpoint = this.config.get('S3_ENDPOINT') || 'http://localhost:9000';
    return `${endpoint}/${this.bucket}/${key}`;
  }
}
