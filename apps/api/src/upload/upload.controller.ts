import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  /**
   * Task 62: POST /api/upload/image
   */
  @Post('image')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async uploadImage(
    @Req() req: any,
    @Body()
    body: {
      fileName: string;
      fileType: string;
      fileSize: number;
      base64Data?: string;
      relatedType?: string;
      relatedId?: string;
    },
  ) {
    const upload = await this.uploadService.uploadImage({
      profileId: req.user.profileId,
      fileName: body.fileName,
      fileType: body.fileType,
      fileSize: body.fileSize,
      base64Data: body.base64Data,
      relatedType: body.relatedType,
      relatedId: body.relatedId,
    });

    return {
      success: true,
      upload: {
        id: upload.id,
        storageUrl: upload.storageUrl,
        thumbnailUrl: upload.thumbnailUrl,
        fileHash: upload.fileHash,
      },
    };
  }

  /**
   * Task 63: POST /api/upload/video
   */
  @Post('video')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async uploadVideo(
    @Req() req: any,
    @Body()
    body: {
      fileName: string;
      fileType: string;
      fileSize: number;
      base64Data?: string;
      relatedType?: string;
      relatedId?: string;
    },
  ) {
    const upload = await this.uploadService.uploadVideo({
      profileId: req.user.profileId,
      fileName: body.fileName,
      fileType: body.fileType,
      fileSize: body.fileSize,
      base64Data: body.base64Data,
      relatedType: body.relatedType,
      relatedId: body.relatedId,
    });

    return {
      success: true,
      upload: {
        id: upload.id,
        storageUrl: upload.storageUrl,
        thumbnailUrl: upload.thumbnailUrl,
        fileHash: upload.fileHash,
      },
    };
  }

  /**
   * Task 64: GET /api/upload/:id
   */
  @Get(':id')
  async getUpload(@Param('id') id: string) {
    const upload = await this.uploadService.getUploadById(id);

    if (!upload) {
      return {
        success: false,
        error: 'Upload not found',
      };
    }

    return {
      success: true,
      upload: {
        id: upload.id,
        fileName: upload.fileName,
        fileType: upload.fileType,
        fileSize: upload.fileSize,
        storageUrl: upload.storageUrl,
        thumbnailUrl: upload.thumbnailUrl,
        createdAt: upload.createdAt,
      },
    };
  }

  /**
   * Task 65: DELETE /api/upload/:id
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteUpload(@Param('id') id: string, @Req() req: any) {
    const upload = await this.uploadService.getUploadById(id);

    if (!upload) {
      return {
        success: false,
        error: 'Upload not found',
      };
    }

    if (upload.profileId !== req.user.profileId) {
      return {
        success: false,
        error: 'Unauthorized',
      };
    }

    await this.uploadService.deleteUpload(id);

    return {
      success: true,
      message: 'Upload deleted',
    };
  }

  @Post('presigned-url')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getPresignedUrl(
    @Req() req: any,
    @Body()
    body: {
      fileName: string;
      fileType: string;
      fileSize: number;
    },
  ) {
    const result = await this.uploadService.generatePresignedUrl({
      profileId: req.user.profileId,
      fileName: body.fileName,
      fileType: body.fileType,
      fileSize: body.fileSize,
    });

    return {
      success: true,
      ...result,
    };
  }
}
