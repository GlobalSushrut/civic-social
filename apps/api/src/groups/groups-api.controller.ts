import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GroupsApiService } from './groups-api.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('groups')
export class GroupsApiController {
  constructor(private readonly groupsService: GroupsApiService) {}

  /**
   * Task 48: POST /api/groups/create
   */
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createGroup(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      slug: string;
      type?: string;
      description?: string;
      jurisdiction: string;
      latitude?: number;
      longitude?: number;
      address?: string;
      privacy?: string;
      membershipType?: string;
      tier?: string;
      businessType?: string;
      domain?: string;
      dataPrivacyLevel?: string;
      isPublic?: boolean;
      requiresApproval?: boolean;
      categories?: Array<{ name: string; description?: string; icon?: string }>;
    },
  ) {
    const group = await this.groupsService.createGroup({
      ...body,
      createdBy: req.user.profileId,
    });

    return {
      success: true,
      group: {
        id: group.id,
        name: group.name,
        slug: group.slug,
        tier: group.tier,
        createdAt: group.createdAt,
      },
    };
  }

  /**
   * Task 49: GET /api/groups/:id
   */
  @Get('my')
  @UseGuards(JwtAuthGuard)
  async myGroups(@Req() req: any) {
    const groups = await this.groupsService.listMyGroups(req.user.profileId);
    return {
      success: true,
      groups,
    };
  }

  @Get('my-memberships')
  @UseGuards(JwtAuthGuard)
  async myMemberships(@Req() req: any) {
    const memberships = await this.groupsService.listMyMemberships(req.user.profileId);
    return {
      success: true,
      memberships,
    };
  }

  @Get(':id/manage/overview')
  @UseGuards(JwtAuthGuard)
  async manageOverview(@Param('id') id: string, @Req() req: any) {
    const overview = await this.groupsService.getManageOverview(id, req.user.profileId);
    return {
      success: true,
      overview,
    };
  }

  @Get(':id/manage/members')
  @UseGuards(JwtAuthGuard)
  async manageMembers(
    @Param('id') id: string,
    @Req() req: any,
    @Query('status') status?: string,
  ) {
    const members = await this.groupsService.listManageMembers(id, req.user.profileId, {
      status,
    });
    return {
      success: true,
      members,
    };
  }

  @Post(':id/manage/members/:memberId/approve')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async approveMember(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Req() req: any,
    @Body() body: { approved: boolean },
  ) {
    const result = await this.groupsService.approveMember(id, req.user.profileId, memberId, body.approved);
    return {
      success: true,
      ...result,
    };
  }

  @Post(':id/manage/members/:memberId/role')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async setMemberRole(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Req() req: any,
    @Body() body: { role: string },
  ) {
    const member = await this.groupsService.setMemberRole(id, req.user.profileId, memberId, body.role);
    return {
      success: true,
      member,
    };
  }

  @Get(':id/manage/categories')
  @UseGuards(JwtAuthGuard)
  async manageCategories(@Param('id') id: string, @Req() req: any) {
    const categories = await this.groupsService.listManageCategories(id, req.user.profileId);
    return {
      success: true,
      categories,
    };
  }

  @Post(':id/manage/categories')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createManageCategory(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { name: string; description?: string; icon?: string },
  ) {
    const category = await this.groupsService.createManageCategory(id, req.user.profileId, body);
    return {
      success: true,
      category,
    };
  }

  @Put(':id/manage/categories/:categoryId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateManageCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
    @Req() req: any,
    @Body() body: { name?: string; description?: string; icon?: string; isActive?: boolean },
  ) {
    const category = await this.groupsService.updateManageCategory(id, req.user.profileId, categoryId, body);
    return {
      success: true,
      category,
    };
  }

  @Post(':id/manage/categories/:categoryId/delete')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteManageCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
    @Req() req: any,
  ) {
    await this.groupsService.deleteManageCategory(id, req.user.profileId, categoryId);
    return {
      success: true,
    };
  }

  @Put(':id/manage/settings')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateManageSettings(
    @Param('id') id: string,
    @Req() req: any,
    @Body()
    body: {
      name?: string;
      description?: string;
      jurisdiction?: string;
      address?: string;
      privacy?: string;
      membershipType?: string;
      tier?: string;
      businessType?: string;
      domain?: string;
      dataPrivacyLevel?: string;
      showInNearbyFeed?: boolean;
      isActive?: boolean;
    },
  ) {
    const group = await this.groupsService.updateManageSettings(id, req.user.profileId, body);
    return {
      success: true,
      group,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getGroup(@Param('id') id: string) {
    const group = await this.groupsService.getGroupById(id);

    if (!group) {
      return {
        success: false,
        error: 'Group not found',
      };
    }

    return {
      success: true,
      group,
    };
  }

  /**
   * Task 50: POST /api/groups/:id/join
   */
  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async joinGroup(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { answers?: any; files?: any },
  ) {
    const result = await this.groupsService.joinGroup(
      id,
      req.user.profileId,
      body.answers,
      body.files,
    );

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Task 51: POST /api/groups/:id/posts
   */
  @Post(':id/posts')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createPost(
    @Param('id') id: string,
    @Req() req: any,
    @Body()
    body: {
      content: string;
      mediaUrls?: string[];
      postType?: string;
    },
  ) {
    const post = await this.groupsService.createPost({
      survaCellId: id,
      profileId: req.user.profileId,
      ...body,
    });

    return {
      success: true,
      post: {
        id: post.id,
        content: post.content,
        status: post.status,
        createdAt: post.createdAt,
      },
    };
  }

  /**
   * Task 52: PUT /api/groups/:id/posts/:postId/approve
   */
  @Put(':id/posts/:postId/approve')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async approvePost(
    @Param('id') groupId: string,
    @Param('postId') postId: string,
    @Req() req: any,
    @Body() body: { approved: boolean; reason?: string },
  ) {
    const result = await this.groupsService.approvePost(
      groupId,
      postId,
      req.user.profileId,
      body.approved,
      body.reason,
    );

    return {
      success: true,
      ...result,
    };
  }

  @Get(':id/posts')
  @UseGuards(JwtAuthGuard)
  async getGroupPosts(
    @Param('id') id: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const posts = await this.groupsService.getGroupPosts(id, {
      status,
      limit: parseInt(limit || '20'),
      offset: parseInt(offset || '0'),
    });

    return {
      success: true,
      posts,
    };
  }

  @Get(':id/members')
  @UseGuards(JwtAuthGuard)
  async getGroupMembers(
    @Param('id') id: string,
    @Req() req: any,
    @Query('role') role?: string,
    @Query('limit') limit?: string,
  ) {
    const members = await this.groupsService.getGroupMembers(id, req.user.profileId, {
      role,
      limit: parseInt(limit || '50'),
    });

    return {
      success: true,
      members,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async listGroups(
    @Query('tier') tier?: string,
    @Query('jurisdiction') jurisdiction?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: string,
  ) {
    const groups = await this.groupsService.listGroups({
      tier,
      jurisdiction,
      search,
      limit: parseInt(limit || '20'),
    });

    return {
      success: true,
      groups,
    };
  }
}
