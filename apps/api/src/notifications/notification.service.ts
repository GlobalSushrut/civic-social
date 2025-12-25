import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { NotificationEntity } from '../entities/notification.entity';

export interface NotificationPayload {
  recipientId: string;
  type: string;
  title: string;
  body: string;
  data?: any;
  actionUrl?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(NotificationEntity) private notifRepo: Repository<NotificationEntity>,
  ) {}

  /**
   * Create and send notification
   */
  async sendNotification(payload: NotificationPayload) {
    // Create notification record
    const notification = this.notifRepo.create({
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      recipientId: payload.recipientId,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      data: payload.data,
      actionUrl: payload.actionUrl,
      priority: payload.priority || 'medium',
    });

    await this.notifRepo.save(notification);

    // Send push notification (Firebase Cloud Messaging)
    await this.sendPushNotification(notification);

    // Send email if high priority
    if (payload.priority === 'high' || payload.priority === 'urgent') {
      await this.sendEmailNotification(notification);
    }

    return notification;
  }

  /**
   * Batch send notifications
   */
  async sendBatchNotifications(payloads: NotificationPayload[]) {
    const notifications = payloads.map((payload) =>
      this.notifRepo.create({
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        recipientId: payload.recipientId,
        type: payload.type,
        title: payload.title,
        body: payload.body,
        data: payload.data,
        actionUrl: payload.actionUrl,
        priority: payload.priority || 'medium',
      }),
    );

    await this.notifRepo.save(notifications);

    // Send push notifications in batch
    await Promise.all(notifications.map((n) => this.sendPushNotification(n)));

    return notifications;
  }

  /**
   * Get user notifications (infinite scroll)
   */
  async getUserNotifications(
    userId: string,
    cursor?: string,
    limit: number = 20,
  ) {
    const query = this.notifRepo
      .createQueryBuilder('notif')
      .where('notif.recipientId = :userId', { userId });

    if (cursor) {
      query.andWhere('notif.createdAt < :cursor', { cursor: new Date(cursor) });
    }

    query.orderBy('notif.createdAt', 'DESC').limit(limit + 1);

    const items = await query.getMany();
    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    return {
      items: resultItems,
      nextCursor: hasMore ? resultItems[resultItems.length - 1].createdAt.toISOString() : null,
      hasMore,
    };
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.notifRepo.count({
      where: {
        recipientId: userId,
        read: false,
      },
    });
  }

  /**
   * Mark as read
   */
  async markAsRead(notificationId: string) {
    await this.notifRepo.update(notificationId, {
      read: true,
      readAt: new Date(),
    });
  }

  /**
   * Mark all as read
   */
  async markAllAsRead(userId: string) {
    await this.notifRepo.update(
      { recipientId: userId, read: false },
      { read: true, readAt: new Date() },
    );
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string) {
    await this.notifRepo.delete(notificationId);
  }

  /**
   * Send push notification via FCM
   */
  private async sendPushNotification(notification: NotificationEntity) {
    // TODO: Integrate with Firebase Cloud Messaging
    console.log(`[FCM] Sending push to ${notification.recipientId}:`, notification.title);

    // Example with FCM:
    // await this.fcm.send({
    //   token: userDeviceToken,
    //   notification: {
    //     title: notification.title,
    //     body: notification.body,
    //   },
    //   data: notification.data,
    // });

    await this.notifRepo.update(notification.id, {
      sent: true,
      sentAt: new Date(),
    });
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(notification: NotificationEntity) {
    // TODO: Integrate with email service
    console.log(`[EMAIL] Sending to ${notification.recipientId}:`, notification.title);
  }

  /**
   * Notification templates
   */
  async notifyIssueConfirmed(issueId: string, issueTitle: string, confirmerName: string, recipientId: string) {
    return this.sendNotification({
      recipientId,
      type: 'issue_confirmed',
      title: 'Issue Confirmed',
      body: `${confirmerName} confirmed your issue: ${issueTitle}`,
      data: { issueId },
      actionUrl: `/issues/${issueId}`,
      priority: 'medium',
    });
  }

  async notifyIssueResolved(issueId: string, issueTitle: string, recipientId: string) {
    return this.sendNotification({
      recipientId,
      type: 'issue_resolved',
      title: 'Issue Resolved! 🎉',
      body: `Your issue has been resolved: ${issueTitle}`,
      data: { issueId },
      actionUrl: `/issues/${issueId}`,
      priority: 'high',
    });
  }

  async notifyNewDiscussion(issueId: string, issueTitle: string, authorName: string, recipientId: string) {
    return this.sendNotification({
      recipientId,
      type: 'new_discussion',
      title: 'New Discussion',
      body: `${authorName} posted in: ${issueTitle}`,
      data: { issueId },
      actionUrl: `/issues/${issueId}#discussions`,
      priority: 'low',
    });
  }

  async notifyQuestionAnswered(questionId: string, question: string, recipientId: string) {
    return this.sendNotification({
      recipientId,
      type: 'question_answered',
      title: 'Question Answered',
      body: `Your question was answered: ${question}`,
      data: { questionId },
      actionUrl: `/questions/${questionId}`,
      priority: 'medium',
    });
  }

  async notifyVoteResult(voteId: string, voteTitle: string, result: string, recipientId: string) {
    return this.sendNotification({
      recipientId,
      type: 'vote_result',
      title: 'Vote Closed',
      body: `Vote result for "${voteTitle}": ${result}`,
      data: { voteId },
      actionUrl: `/votes/${voteId}`,
      priority: 'high',
    });
  }
}
