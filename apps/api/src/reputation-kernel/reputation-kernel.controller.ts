import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ReputationKernelService } from './reputation-kernel.service';
import { AdminReputationEntity } from './entities/admin-reputation.entity';
import { GroupReputationEntity } from './entities/group-reputation.entity';
import { RBACGuard } from '../rbac/rbac.guard';
import { Roles } from '../rbac/roles.decorator';
import { RequirePermissions } from '../rbac/permissions.decorator';
import { Permission } from '../rbac/permissions.enum';
import { CalculationService } from './services/calculation.service';
import { ContextualReputationQueryDto, ContextualReputationParamsDto, CalculateDimensionDto } from './dto/contextual-reputation.dto';

@Controller('reputation-kernel')
export class ReputationKernelController {
  constructor(
    private readonly reputationKernelService: ReputationKernelService,
    private readonly calculationService: CalculationService,
  ) {}

  @Get('admin/:userId')
  @UseGuards(RBACGuard)
  @Roles('ADMIN', 'MODERATOR')
  async getAdminReputation(@Param('userId') userId: string): Promise<AdminReputationEntity> {
    return this.reputationKernelService.getAdminReputation(userId);
  }

  @Get('group/:groupId')
  async getGroupReputation(@Param('groupId') groupId: string): Promise<GroupReputationEntity> {
    return this.reputationKernelService.getGroupReputation(groupId);
  }

  @Post('event')
  @UseGuards(RBACGuard)
  async recordEvent(
    @Body() eventData: {
      entityType: 'admin' | 'group';
      entityId: string;
      eventType: string;
      data: Record<string, any>;
    },
  ): Promise<{ success: boolean }> {
    await this.reputationKernelService.recordEvent(
      eventData.entityType,
      eventData.entityId,
      eventData.eventType,
      eventData.data,
    );
    
    return { success: true };
  }

  @Get('admin/:userId/band')
  async getAdminReputationBand(@Param('userId') userId: string): Promise<{ band: string }> {
    const reputation = await this.reputationKernelService.getAdminReputation(userId);
    return { band: reputation.reputationBand };
  }

  @Get('group/:groupId/band')
  async getGroupReputationBand(@Param('groupId') groupId: string): Promise<{ band: string }> {
    const reputation = await this.reputationKernelService.getGroupReputation(groupId);
    return { band: reputation.reputationBand };
  }

  @Get('contextual/:entityType/:entityId')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getContextualReputation(
    @Param() params: ContextualReputationParamsDto,
    @Query() query: ContextualReputationQueryDto,
  ) {
    // Build context parameters from query
    const contextParameters: Record<string, any> = {};
    
    if (query.domain) contextParameters.domain = query.domain;
    if (query.regionType) contextParameters.regionType = query.regionType;
    if (query.culturalContextType) contextParameters.culturalContextType = query.culturalContextType;
    
    // Only pass context parameters if at least one is provided
    const hasContextParams = Object.keys(contextParameters).length > 0;
    
    return this.calculationService.calculateEntityReputation(
      params.entityId,
      params.entityType,
      query.contextId,
      hasContextParams ? contextParameters : undefined,
    );
  }
  
  @Post('dimension/calculate')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async calculateDimension(@Body() body: CalculateDimensionDto) {
    return this.calculationService.calculateDimension(
      body.entityId,
      body.entityType,
      body.dimensionCode,
      body.metrics,
    );
  }
}
