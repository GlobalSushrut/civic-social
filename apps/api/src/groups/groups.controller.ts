import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { SignedGuard } from '../identity/signed.guard';

@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @UseGuards(SignedGuard)
  async create(@Body() body: any) {
    return this.groupsService.create({
      name: body.name,
      type: body.type,
      description: body.description,
      location: body.location,
      privacy: body.privacy,
      membershipType: body.membershipType,
      creatorId: body.userId, // From SignedGuard
      categories: body.categories,
    });
  }

  @Get()
  async findAll(@Query() query: any) {
    return this.groupsService.findAll({
      type: query.type,
      location: query.location,
      search: query.search,
      limit: query.limit ? parseInt(query.limit) : 20,
      cursor: query.cursor,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.groupsService.findById(id);
  }

  @Put(':id')
  @UseGuards(SignedGuard)
  async update(@Param('id') id: string, @Body() body: any) {
    return this.groupsService.update(id, body.userId, body);
  }

  @Delete(':id')
  @UseGuards(SignedGuard)
  async delete(@Param('id') id: string, @Body() body: any) {
    return this.groupsService.delete(id, body.userId);
  }

  @Post(':id/join')
  @UseGuards(SignedGuard)
  async join(@Param('id') id: string, @Body() body: any) {
    return this.groupsService.join(id, body.userId, body.invitedBy);
  }

  @Post(':id/leave')
  @UseGuards(SignedGuard)
  async leave(@Param('id') id: string, @Body() body: any) {
    return this.groupsService.leave(id, body.userId);
  }

  @Get(':id/members')
  async getMembers(@Param('id') id: string, @Query() query: any) {
    return this.groupsService.getMembers(id, {
      role: query.role,
      status: query.status,
      limit: query.limit ? parseInt(query.limit) : 50,
      cursor: query.cursor,
    });
  }

  @Post(':id/members/:userId/role')
  @UseGuards(SignedGuard)
  async assignRole(@Param('id') id: string, @Param('userId') userId: string, @Body() body: any) {
    return this.groupsService.assignRole(id, body.adminId, userId, body.role, body.permissions);
  }

  @Post(':id/categories')
  @UseGuards(SignedGuard)
  async createCategory(@Param('id') id: string, @Body() body: any) {
    return this.groupsService.createCategory(id, body.userId, {
      name: body.name,
      description: body.description,
      icon: body.icon,
    });
  }

  @Get(':id/categories')
  async getCategories(@Param('id') id: string) {
    return this.groupsService.getCategories(id);
  }

  @Put(':id/categories/:catId')
  @UseGuards(SignedGuard)
  async updateCategory(@Param('id') id: string, @Param('catId') catId: string, @Body() body: any) {
    return this.groupsService.updateCategory(id, body.userId, catId, body);
  }

  @Delete(':id/categories/:catId')
  @UseGuards(SignedGuard)
  async deleteCategory(@Param('id') id: string, @Param('catId') catId: string, @Body() body: any) {
    return this.groupsService.deleteCategory(id, body.userId, catId);
  }
}
