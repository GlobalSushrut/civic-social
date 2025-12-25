import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GroupManagementService } from './group-management.service';
import { AnalyticsService } from './analytics.service';
import { APIAccessService } from './api-access.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('enterprise')
@UseGuards(JwtAuthGuard)
export class EnterpriseController {
  constructor(
    private readonly groupManagement: GroupManagementService,
    private readonly analytics: AnalyticsService,
    private readonly apiAccess: APIAccessService,
  ) {}

  // ==================== GROUP MANAGEMENT ====================

  /**
   * Bulk invite members
   */
  @Post('groups/:groupId/bulk-invite')
  async bulkInvite(
    @Param('groupId') groupId: string,
    @Body() body: { emails: string[]; role?: string; message?: string },
  ) {
    const operation = await this.groupManagement.bulkInvite({
      groupId,
      ...body,
    });

    return {
      success: true,
      operation,
      message: 'Bulk invite started',
    };
  }

  /**
   * Bulk import members
   */
  @Post('groups/:groupId/bulk-import')
  async bulkImport(
    @Param('groupId') groupId: string,
    @Body() body: { csvData: string; mapping: Record<string, string> },
  ) {
    const operation = await this.groupManagement.bulkImport({
      groupId,
      ...body,
    });

    return {
      success: true,
      operation,
      message: 'Bulk import started',
    };
  }

  /**
   * Bulk export members
   */
  @Post('groups/:groupId/bulk-export')
  async bulkExport(
    @Param('groupId') groupId: string,
    @Body() body: { format: 'csv' | 'json' | 'xlsx'; fields: string[]; filters?: any },
  ) {
    const result = await this.groupManagement.bulkExport({
      groupId,
      ...body,
    });

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Bulk role change
   */
  @Post('groups/:groupId/bulk-role-change')
  async bulkRoleChange(
    @Param('groupId') groupId: string,
    @Body() body: { memberIds: string[]; newRole: string },
  ) {
    const operation = await this.groupManagement.bulkRoleChange({
      groupId,
      ...body,
    });

    return {
      success: true,
      operation,
      message: 'Bulk role change started',
    };
  }

  /**
   * Create member segment
   */
  @Post('groups/:groupId/segments')
  async createSegment(
    @Param('groupId') groupId: string,
    @Body() body: { name: string; description: string; filters: any },
  ) {
    const segment = await this.groupManagement.createSegment({
      groupId,
      ...body,
    });

    return {
      success: true,
      segment,
    };
  }

  /**
   * Message segment
   */
  @Post('segments/:segmentId/message')
  async messageSegment(
    @Param('segmentId') segmentId: string,
    @Body() body: { subject: string; message: string; channel: 'email' | 'push' | 'inmail' },
  ) {
    const result = await this.groupManagement.messageSegment({
      segmentId,
      ...body,
    });

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Get member analytics
   */
  @Get('groups/:groupId/member-analytics')
  async getMemberAnalytics(@Param('groupId') groupId: string) {
    const analytics = await this.groupManagement.getMemberAnalytics(groupId);

    return {
      success: true,
      analytics,
    };
  }

  /**
   * Search members
   */
  @Post('groups/:groupId/members/search')
  async searchMembers(
    @Param('groupId') groupId: string,
    @Body() body: any,
  ) {
    const result = await this.groupManagement.searchMembers({
      groupId,
      ...body,
    });

    return {
      success: true,
      ...result,
    };
  }

  // ==================== ANALYTICS ====================

  /**
   * Get analytics dashboard
   */
  @Get('groups/:groupId/analytics/dashboard')
  async getDashboard(
    @Param('groupId') groupId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    const dashboard = await this.analytics.getDashboard({
      groupId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    return {
      success: true,
      dashboard,
    };
  }

  /**
   * Get member growth analytics
   */
  @Get('groups/:groupId/analytics/growth')
  async getMemberGrowth(
    @Param('groupId') groupId: string,
    @Query() query: any,
  ) {
    const growth = await this.analytics.getMemberGrowth({
      groupId,
      period: query.period || 'month',
      startDate: new Date(query.startDate),
      endDate: new Date(query.endDate),
    });

    return {
      success: true,
      growth,
    };
  }

  /**
   * Get engagement funnel
   */
  @Get('groups/:groupId/analytics/funnel')
  async getEngagementFunnel(
    @Param('groupId') groupId: string,
    @Query() query: any,
  ) {
    const funnel = await this.analytics.getEngagementFunnel({
      groupId,
      startDate: new Date(query.startDate),
      endDate: new Date(query.endDate),
    });

    return {
      success: true,
      funnel,
    };
  }

  /**
   * Get content performance
   */
  @Get('groups/:groupId/analytics/content')
  async getContentPerformance(
    @Param('groupId') groupId: string,
    @Query() query: any,
  ) {
    const performance = await this.analytics.getContentPerformance({
      groupId,
      contentType: query.contentType,
      startDate: new Date(query.startDate),
      endDate: new Date(query.endDate),
    });

    return {
      success: true,
      performance,
    };
  }

  /**
   * Create custom report
   */
  @Post('groups/:groupId/analytics/reports')
  async createCustomReport(
    @Param('groupId') groupId: string,
    @Body() body: any,
  ) {
    const report = await this.analytics.createCustomReport({
      groupId,
      ...body,
    });

    return {
      success: true,
      report,
    };
  }

  /**
   * Generate report
   */
  @Get('analytics/reports/:reportId')
  async generateReport(@Param('reportId') reportId: string) {
    const result = await this.analytics.generateReport(reportId);

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Export report
   */
  @Post('analytics/reports/:reportId/export')
  async exportReport(
    @Param('reportId') reportId: string,
    @Body() body: { format: 'csv' | 'pdf' | 'xlsx' | 'json' },
  ) {
    const result = await this.analytics.exportReport({
      reportId,
      format: body.format,
    });

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Get real-time metrics
   */
  @Get('groups/:groupId/analytics/realtime')
  async getRealTimeMetrics(@Param('groupId') groupId: string) {
    const metrics = await this.analytics.getRealTimeMetrics(groupId);

    return {
      success: true,
      metrics,
    };
  }

  // ==================== API ACCESS ====================

  /**
   * Generate API key
   */
  @Post('groups/:groupId/api-keys')
  async generateAPIKey(
    @Param('groupId') groupId: string,
    @Body() body: { name: string; scopes: string[]; rateLimit?: number; expiresIn?: number },
  ) {
    const apiKey = await this.apiAccess.generateAPIKey({
      groupId,
      ...body,
    });

    return {
      success: true,
      apiKey,
      message: 'API key generated successfully. Store the secret securely.',
    };
  }

  /**
   * List API keys
   */
  @Get('groups/:groupId/api-keys')
  async listAPIKeys(@Param('groupId') groupId: string) {
    const apiKeys = await this.apiAccess.listAPIKeys(groupId);

    return {
      success: true,
      apiKeys: apiKeys.map(key => ({
        ...key,
        secret: '***', // Hide secret
      })),
    };
  }

  /**
   * Revoke API key
   */
  @Delete('api-keys/:keyId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revokeAPIKey(@Param('keyId') keyId: string) {
    await this.apiAccess.revokeAPIKey(keyId);
  }

  /**
   * Get API usage
   */
  @Get('groups/:groupId/api-usage')
  async getAPIUsage(
    @Param('groupId') groupId: string,
    @Query() query: any,
  ) {
    const usage = await this.apiAccess.getAPIUsage({
      groupId,
      startDate: new Date(query.startDate),
      endDate: new Date(query.endDate),
    });

    return {
      success: true,
      usage,
    };
  }

  /**
   * Create webhook
   */
  @Post('groups/:groupId/webhooks')
  async createWebhook(
    @Param('groupId') groupId: string,
    @Body() body: { url: string; events: string[]; secret?: string },
  ) {
    const webhook = await this.apiAccess.createWebhook({
      groupId,
      ...body,
    });

    return {
      success: true,
      webhook,
    };
  }

  /**
   * List webhooks
   */
  @Get('groups/:groupId/webhooks')
  async listWebhooks(@Param('groupId') groupId: string) {
    const webhooks = await this.apiAccess.listWebhooks(groupId);

    return {
      success: true,
      webhooks,
    };
  }

  /**
   * Update webhook
   */
  @Put('webhooks/:webhookId')
  async updateWebhook(
    @Param('webhookId') webhookId: string,
    @Body() body: any,
  ) {
    const webhook = await this.apiAccess.updateWebhook(webhookId, body);

    return {
      success: true,
      webhook,
    };
  }

  /**
   * Delete webhook
   */
  @Delete('webhooks/:webhookId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteWebhook(@Param('webhookId') webhookId: string) {
    await this.apiAccess.deleteWebhook(webhookId);
  }

  /**
   * Get webhook logs
   */
  @Get('webhooks/:webhookId/logs')
  async getWebhookLogs(
    @Param('webhookId') webhookId: string,
    @Query('limit') limit?: number,
  ) {
    const logs = await this.apiAccess.getWebhookLogs({
      webhookId,
      limit,
    });

    return {
      success: true,
      logs,
    };
  }

  /**
   * Test webhook
   */
  @Post('webhooks/:webhookId/test')
  async testWebhook(@Param('webhookId') webhookId: string) {
    const result = await this.apiAccess.testWebhook(webhookId);

    return {
      success: result.success,
      ...result,
    };
  }
}
