import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InMailService } from './inmail.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('inmail')
export class InMailController {
  constructor(private readonly inmailService: InMailService) {}

  /**
   * Task 58: GET /api/inmail/threads
   */
  @Get('threads')
  @UseGuards(JwtAuthGuard)
  async getThreads(
    @Req() req: any,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const threads = await this.inmailService.getThreads(req.user.profileId, {
      limit: parseInt(limit || '20'),
      offset: parseInt(offset || '0'),
    });

    return {
      success: true,
      threads,
    };
  }

  /**
   * Task 59: POST /api/inmail/threads/create
   */
  @Post('threads/create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createThread(
    @Req() req: any,
    @Body()
    body: {
      participantIds: string[];
      subject?: string;
      eoId?: string;
      listingId?: string;
      initialMessage?: string;
    },
  ) {
    const thread = await this.inmailService.createThread({
      creatorId: req.user.profileId,
      participantIds: [req.user.profileId, ...body.participantIds],
      subject: body.subject,
      eoId: body.eoId,
      listingId: body.listingId,
      initialMessage: body.initialMessage,
    });

    return {
      success: true,
      thread: {
        id: thread.id,
        participantIds: thread.participantIds,
        subject: thread.subject,
        createdAt: thread.createdAt,
      },
    };
  }

  /**
   * Task 60: GET /api/inmail/threads/:id/messages
   */
  @Get('threads/:id/messages')
  @UseGuards(JwtAuthGuard)
  async getMessages(
    @Param('id') threadId: string,
    @Req() req: any,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    // Verify user is participant
    const hasAccess = await this.inmailService.verifyThreadAccess(
      threadId,
      req.user.profileId,
    );

    if (!hasAccess) {
      return {
        success: false,
        error: 'Access denied',
      };
    }

    const messages = await this.inmailService.getMessages(threadId, {
      limit: parseInt(limit || '50'),
      offset: parseInt(offset || '0'),
    });

    return {
      success: true,
      messages,
    };
  }

  /**
   * Task 61: POST /api/inmail/threads/:id/messages
   */
  @Post('threads/:id/messages')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @Param('id') threadId: string,
    @Req() req: any,
    @Body()
    body: {
      content?: string;
      messageType?: string;
      storageUrl?: string;
      paymentAmount?: number;
      paymentCurrency?: string;
      paymentReason?: string;
    },
  ) {
    const hasAccess = await this.inmailService.verifyThreadAccess(
      threadId,
      req.user.profileId,
    );

    if (!hasAccess) {
      return {
        success: false,
        error: 'Access denied',
      };
    }

    const message = await this.inmailService.sendMessage({
      threadId,
      senderProfileId: req.user.profileId,
      content: body.content,
      messageType: body.messageType || 'text',
      storageUrl: body.storageUrl,
      paymentAmount: body.paymentAmount,
      paymentCurrency: body.paymentCurrency,
      paymentReason: body.paymentReason,
    });

    return {
      success: true,
      message: {
        id: message.id,
        threadId: message.threadId,
        messageType: message.messageType,
        createdAt: message.createdAt,
      },
    };
  }

  @Get('threads/:id')
  @UseGuards(JwtAuthGuard)
  async getThread(@Param('id') threadId: string, @Req() req: any) {
    const hasAccess = await this.inmailService.verifyThreadAccess(
      threadId,
      req.user.profileId,
    );

    if (!hasAccess) {
      return {
        success: false,
        error: 'Access denied',
      };
    }

    const thread = await this.inmailService.getThreadById(threadId);

    return {
      success: true,
      thread,
    };
  }

  @Post('threads/:id/archive')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async archiveThread(@Param('id') threadId: string, @Req() req: any) {
    const hasAccess = await this.inmailService.verifyThreadAccess(
      threadId,
      req.user.profileId,
    );

    if (!hasAccess) {
      return {
        success: false,
        error: 'Access denied',
      };
    }

    await this.inmailService.archiveThread(threadId);

    return {
      success: true,
      message: 'Thread archived',
    };
  }

  @Post('messages/:id/read')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Param('id') messageId: string, @Req() req: any) {
    await this.inmailService.markMessageAsRead(messageId, req.user.profileId);

    return {
      success: true,
      message: 'Message marked as read',
    };
  }
}
