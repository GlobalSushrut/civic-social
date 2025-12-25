import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ContextService } from '../services/context.service';
import { ReputationContextEntity } from '../entities/reputation-context.entity';
import { RBACGuard } from '../../rbac/rbac.guard';
import { RequirePermissions } from '../../rbac/permissions.decorator';
import { Permission } from '../../rbac/permissions.enum';

@Controller('reputation-kernel/contexts')
export class ContextController {
  constructor(private readonly contextService: ContextService) {}

  @Get()
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getAllContexts(
    @Query('contextType') contextType?: string,
    @Query('parentContextId') parentContextId?: string,
    @Query('isActive') isActive?: boolean,
    @Query('tags') tags?: string,
  ): Promise<ReputationContextEntity[]> {
    const parsedTags = tags ? tags.split(',') : undefined;
    
    return this.contextService.getAllContexts({
      contextType,
      parentContextId,
      isActive,
      tags: parsedTags,
    });
  }

  @Get(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getContextById(@Param('id') id: string): Promise<ReputationContextEntity> {
    return this.contextService.getContextById(id);
  }

  @Get('code/:code')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getContextByCode(@Param('code') code: string): Promise<ReputationContextEntity> {
    return this.contextService.getContextByCode(code);
  }

  @Get(':id/hierarchy')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async getContextHierarchy(@Param('id') id: string): Promise<ReputationContextEntity[]> {
    return this.contextService.getContextHierarchy(id);
  }

  @Post()
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async createContext(@Body() contextData: Partial<ReputationContextEntity>): Promise<ReputationContextEntity> {
    return this.contextService.createContext(contextData);
  }

  @Put(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async updateContext(
    @Param('id') id: string,
    @Body() contextData: Partial<ReputationContextEntity>
  ): Promise<ReputationContextEntity> {
    return this.contextService.updateContext(id, contextData);
  }

  @Delete(':id')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.MANAGE_REPUTATION)
  async deleteContext(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.contextService.deleteContext(id);
    return { success: true };
  }

  @Post('detect')
  @UseGuards(RBACGuard)
  @RequirePermissions(Permission.VIEW_REPUTATION)
  async detectContext(@Body() parameters: Record<string, any>): Promise<ReputationContextEntity | null> {
    return this.contextService.detectContext(parameters);
  }
}
