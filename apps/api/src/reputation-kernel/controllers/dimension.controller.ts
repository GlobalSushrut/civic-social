import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { DimensionService } from '../services/dimension.service';
import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';
import { EntityDimensionEntity } from '../entities/entity-dimension.entity';
import { RBACGuard } from '../../rbac/rbac.guard';
import { RequirePermissions } from '../../rbac/permissions.decorator';
import { Permission } from '../../rbac/permissions.enum';

@Controller('reputation-kernel/dimensions')
export class DimensionController {
  constructor(private readonly dimensionService: DimensionService) {}

  @Get()
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getAllDimensions(
    @Query('domain') domain?: string,
    @Query('entityType') entityType?: 'admin' | 'group' | 'user' | 'content',
    @Query('isActive') isActive?: boolean,
    @Query('isCore') isCore?: boolean,
    @Query('tags') tags?: string,
  ): Promise<ReputationDimensionEntity[]> {
    const parsedTags = tags ? tags.split(',') : undefined;
    
    return this.dimensionService.getAllDimensions({
      domain,
      entityType,
      isActive,
      isCore,
      tags: parsedTags,
    });
  }

  @Get(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getDimensionById(@Param('id') id: string): Promise<ReputationDimensionEntity> {
    return this.dimensionService.getDimensionById(id);
  }

  @Get('code/:code')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getDimensionByCode(@Param('code') code: string): Promise<ReputationDimensionEntity> {
    return this.dimensionService.getDimensionByCode(code);
  }

  @Post()
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async createDimension(@Body() dimensionData: Partial<ReputationDimensionEntity>): Promise<ReputationDimensionEntity> {
    return this.dimensionService.createDimension(dimensionData);
  }

  @Put(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async updateDimension(
    @Param('id') id: string,
    @Body() dimensionData: Partial<ReputationDimensionEntity>
  ): Promise<ReputationDimensionEntity> {
    return this.dimensionService.updateDimension(id, dimensionData);
  }

  @Delete(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async deleteDimension(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.dimensionService.deleteDimension(id);
    return { success: true };
  }

  @Get('entity/:entityType/:entityId')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getEntityDimensions(
    @Param('entityType') entityType: 'admin' | 'group' | 'user' | 'content',
    @Param('entityId') entityId: string,
    @Query('includeDisabled') includeDisabled?: boolean,
  ): Promise<EntityDimensionEntity[]> {
    return this.dimensionService.getEntityDimensions(entityId, entityType, includeDisabled);
  }

  @Get('entity/:entityType/:entityId/:dimensionId')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getEntityDimension(
    @Param('entityType') entityType: 'admin' | 'group' | 'user' | 'content',
    @Param('entityId') entityId: string,
    @Param('dimensionId') dimensionId: string,
  ): Promise<EntityDimensionEntity> {
    return this.dimensionService.getEntityDimension(dimensionId, entityId, entityType);
  }

  @Post('entity/:entityType/:entityId/:dimensionId')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async assignDimensionToEntity(
    @Param('entityType') entityType: 'admin' | 'group' | 'user' | 'content',
    @Param('entityId') entityId: string,
    @Param('dimensionId') dimensionId: string,
    @Body() config: {
      customWeight?: number;
      isEnabled?: boolean;
      customConfig?: Record<string, any>;
    },
  ): Promise<EntityDimensionEntity> {
    return this.dimensionService.assignDimensionToEntity(
      dimensionId,
      entityId,
      entityType,
      config,
    );
  }

  @Put('entity/:entityType/:entityId/:dimensionId/value')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async updateEntityDimensionValue(
    @Param('entityType') entityType: 'admin' | 'group' | 'user' | 'content',
    @Param('entityId') entityId: string,
    @Param('dimensionId') dimensionId: string,
    @Body() data: { value: number; confidence: number },
  ): Promise<EntityDimensionEntity> {
    return this.dimensionService.updateEntityDimensionValue(
      dimensionId,
      entityId,
      entityType,
      data.value,
      data.confidence,
    );
  }

  @Delete('entity/:entityType/:entityId/:dimensionId')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async removeDimensionFromEntity(
    @Param('entityType') entityType: 'admin' | 'group' | 'user' | 'content',
    @Param('entityId') entityId: string,
    @Param('dimensionId') dimensionId: string,
  ): Promise<{ success: boolean }> {
    await this.dimensionService.removeDimensionFromEntity(dimensionId, entityId, entityType);
    return { success: true };
  }
}
