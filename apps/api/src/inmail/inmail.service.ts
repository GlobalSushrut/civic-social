import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InMailThreadEntity } from '../entities/inmail-thread.entity';
import { InMailMessageEntity } from '../entities/inmail-message.entity';
import { CryptoService } from '../auth/crypto.service';

@Injectable()
export class InMailService {
  constructor(
    @InjectRepository(InMailThreadEntity)
    private threadRepository: Repository<InMailThreadEntity>,
    @InjectRepository(InMailMessageEntity)
    private messageRepository: Repository<InMailMessageEntity>,
    private cryptoService: CryptoService,
  ) {}

  async getThreads(
    profileId: string,
    options: { limit: number; offset: number },
  ) {
    return await this.threadRepository
      .createQueryBuilder('thread')
      .where(':profileId = ANY(thread.participantIds)', { profileId })
      .andWhere('thread.isArchived = false')
      .orderBy('thread.lastMessageAt', 'DESC', 'NULLS LAST')
      .addOrderBy('thread.createdAt', 'DESC')
      .skip(options.offset)
      .take(options.limit)
      .getMany();
  }

  async createThread(data: {
    creatorId: string;
    participantIds: string[];
    subject?: string;
    eoId?: string;
    listingId?: string;
    initialMessage?: string;
  }) {
    const thread = this.threadRepository.create({
      participantIds: data.participantIds,
      subject: data.subject,
      eoId: data.eoId,
      listingId: data.listingId,
    });

    const savedThread = await this.threadRepository.save(thread);

    if (data.initialMessage) {
      await this.sendMessage({
        threadId: savedThread.id,
        senderProfileId: data.creatorId,
        content: data.initialMessage,
        messageType: 'text',
      });
    }

    return savedThread;
  }

  async getMessages(
    threadId: string,
    options: { limit: number; offset: number },
  ) {
    return await this.messageRepository
      .createQueryBuilder('message')
      .where('message.threadId = :threadId', { threadId })
      .orderBy('message.createdAt', 'DESC')
      .skip(options.offset)
      .take(options.limit)
      .getMany();
  }

  async sendMessage(data: {
    threadId: string;
    senderProfileId: string;
    content?: string;
    messageType: string;
    storageUrl?: string;
    paymentAmount?: number;
    paymentCurrency?: string;
    paymentReason?: string;
  }) {
    const messageHash = this.cryptoService.hash(
      `${data.threadId}:${data.senderProfileId}:${Date.now()}`,
    );

    const message = this.messageRepository.create({
      threadId: data.threadId,
      senderProfileId: data.senderProfileId,
      messageHash,
      content: data.content,
      messageType: data.messageType as any,
      storageUrl: data.storageUrl,
      paymentAmount: data.paymentAmount,
      paymentCurrency: data.paymentCurrency,
      paymentReason: data.paymentReason,
    });

    const savedMessage = await this.messageRepository.save(message);

    // Update thread's lastMessageAt
    await this.threadRepository.update(data.threadId, {
      lastMessageAt: new Date(),
    });

    return savedMessage;
  }

  async verifyThreadAccess(threadId: string, profileId: string): Promise<boolean> {
    const thread = await this.threadRepository.findOne({
      where: { id: threadId },
    });

    if (!thread) {
      return false;
    }

    return thread.participantIds.includes(profileId);
  }

  async getThreadById(threadId: string) {
    return await this.threadRepository.findOne({
      where: { id: threadId },
    });
  }

  async archiveThread(threadId: string) {
    await this.threadRepository.update(threadId, {
      isArchived: true,
    });
  }

  async markMessageAsRead(messageId: string, profileId: string) {
    const message = await this.messageRepository.findOne({
      where: { id: messageId },
    });

    if (message && message.senderProfileId !== profileId) {
      await this.messageRepository.update(messageId, {
        isRead: true,
        readAt: new Date(),
      });
    }
  }
}
