import { Body, Controller, Get, Param, Post, Put, Query, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { IssuesService } from './issues.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('groups/:groupId/issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Param('groupId') groupId: string, @Req() req: any, @Body() body: any) {
    const rawPriority = (body.priority || '').toString().toLowerCase();
    const priority = rawPriority === 'medium' ? 'normal' : rawPriority;

    const issue = await this.issuesService.create({
      groupId,
      // categoryId is group-specific in the data model; if UI sends a string slug, we accept it.
      categoryId: body.categoryId || body.category,
      reporterId: req.user.profileId,
      title: body.title,
      description: body.description,
      voiceTranscript: body.voiceTranscript,
      priority,
      latitude: body.latitude,
      longitude: body.longitude,
      mediaKeys: body.mediaKeys,
      isAnonymous: body.isAnonymous,
    });

    return {
      success: true,
      issue,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Param('groupId') groupId: string, @Req() req: any, @Query() query: any) {
    const result = await this.issuesService.findAll({
      groupId,
      categoryId: query.categoryId,
      status: query.status,
      priority: query.priority,
      verificationLevel: query.verificationLevel,
      search: query.search,
      limit: query.limit ? parseInt(query.limit) : 20,
      cursor: query.cursor,
      requesterId: req.user.profileId,
    });

    return {
      success: true,
      ...result,
    };
  }
}

@Controller('issues')
export class IssueController {
  constructor(private readonly issuesService: IssuesService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.issuesService.findById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Req() req: any, @Body() body: any) {
    return this.issuesService.update(id, req.user.profileId, body);
  }

  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard)
  async confirm(@Param('id') id: string, @Req() req: any) {
    return this.issuesService.confirm(id, req.user.profileId);
  }

  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  async vote(@Param('id') id: string, @Req() req: any, @Body() body: any) {
    return this.issuesService.vote(id, req.user.profileId, body.voteType);
  }

  @Post(':id/resolve')
  @UseGuards(JwtAuthGuard)
  async resolve(@Param('id') id: string, @Req() req: any, @Body() body: any) {
    return this.issuesService.resolve(id, req.user.profileId, body.resolutionNote);
  }

  @Post(':id/close')
  @UseGuards(JwtAuthGuard)
  async close(@Param('id') id: string, @Req() req: any) {
    return this.issuesService.close(id, req.user.profileId);
  }
}
