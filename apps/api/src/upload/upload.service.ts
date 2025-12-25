import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MediaUploadEntity } from '../entities/media-upload.entity';
import { CryptoService } from '../auth/crypto.service';

@Injectable()
export class UploadService {
  constructor(
    @InjectRepository(MediaUploadEntity)
    private uploadRepository: Repository<MediaUploadEntity>,
    private cryptoService: CryptoService,
  ) {}

  async uploadImage(data: {
    profileId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    base64Data?: string;
    relatedType?: string;
    relatedId?: string;
  }) {
    const fileHash = this.cryptoService.hash(
      `${data.fileName}:${data.profileId}:${Date.now()}`,
    );

    // In production, upload to S3/CDN
    const storageUrl = `https://cdn.civic.app/uploads/${fileHash}`;
    const thumbnailUrl = `https://cdn.civic.app/thumbnails/${fileHash}`;

    const upload = this.uploadRepository.create({
      profileId: data.profileId,
      fileName: data.fileName,
      fileType: data.fileType,
      fileSize: data.fileSize,
      mimeType: this.getMimeType(data.fileType),
      storageUrl,
      thumbnailUrl,
      fileHash,
      relatedType: data.relatedType,
      relatedId: data.relatedId,
    });

    return await this.uploadRepository.save(upload);
  }

  async uploadVideo(data: {
    profileId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    base64Data?: string;
    relatedType?: string;
    relatedId?: string;
  }) {
    const fileHash = this.cryptoService.hash(
      `${data.fileName}:${data.profileId}:${Date.now()}`,
    );

    // In production, upload to S3/CDN
    const storageUrl = `https://cdn.civic.app/videos/${fileHash}`;
    const thumbnailUrl = `https://cdn.civic.app/video-thumbnails/${fileHash}`;

    const upload = this.uploadRepository.create({
      profileId: data.profileId,
      fileName: data.fileName,
      fileType: data.fileType,
      fileSize: data.fileSize,
      mimeType: this.getMimeType(data.fileType),
      storageUrl,
      thumbnailUrl,
      fileHash,
      relatedType: data.relatedType,
      relatedId: data.relatedId,
    });

    return await this.uploadRepository.save(upload);
  }

  async getUploadById(id: string) {
    return await this.uploadRepository.findOne({ where: { id } });
  }

  async deleteUpload(id: string) {
    // In production, also delete from S3/CDN
    await this.uploadRepository.delete(id);
  }

  async generatePresignedUrl(data: {
    profileId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
  }) {
    // In production, generate S3 presigned URL
    const uploadId = this.cryptoService.generateNonce();
    const presignedUrl = `https://cdn.civic.app/upload/${uploadId}`;

    return {
      uploadId,
      presignedUrl,
      expiresIn: 3600, // 1 hour
      fields: {
        key: uploadId,
        'Content-Type': this.getMimeType(data.fileType),
      },
    };
  }

  private getMimeType(fileType: string): string {
    const mimeTypes: { [key: string]: string } = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      mp4: 'video/mp4',
      webm: 'video/webm',
      mov: 'video/quicktime',
    };

    return mimeTypes[fileType.toLowerCase()] || 'application/octet-stream';
  }
}
