import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionEntity } from '../entities/question.entity';
import { IssueEntity } from '../entities/issue.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(QuestionEntity) private questionRepo: Repository<QuestionEntity>,
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(GroupMemberEntity) private memberRepo: Repository<GroupMemberEntity>,
  ) {}

  /**
   * Ask a question about an issue
   */
  async askQuestion(data: {
    issueId: string;
    askerDid: string;
    question: string;
    voiceTranscript?: string;
  }) {
    // Verify issue exists
    const issue = await this.issueRepo.findOne({ where: { id: data.issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    // Verify user is member
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId: data.askerDid, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Create question
    const question = this.questionRepo.create({
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      issueId: data.issueId,
      askerDid: data.askerDid,
      question: data.question,
      voiceTranscript: data.voiceTranscript,
      status: 'open',
    });

    await this.questionRepo.save(question);
    return question;
  }

  /**
   * Answer a question
   */
  async answerQuestion(data: {
    questionId: string;
    answererDid: string;
    answer: string;
  }) {
    const question = await this.questionRepo.findOne({ where: { id: data.questionId } });
    if (!question) throw new NotFoundException('Question not found');

    // Verify answerer is member
    const issue = await this.issueRepo.findOne({ where: { id: question.issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId: data.answererDid, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Update question
    await this.questionRepo.update(data.questionId, {
      answer: data.answer,
      answeredBy: data.answererDid,
      answeredAt: new Date(),
      status: 'answered',
    });

    return this.questionRepo.findOne({ where: { id: data.questionId } });
  }

  /**
   * Get questions for issue
   */
  async getQuestions(issueId: string, status?: string) {
    const query = this.questionRepo
      .createQueryBuilder('q')
      .where('q.issueId = :issueId', { issueId });

    if (status) {
      query.andWhere('q.status = :status', { status });
    }

    query
      .orderBy('q.isImportant', 'DESC')
      .addOrderBy('q.upvotes', 'DESC')
      .addOrderBy('q.createdAt', 'DESC');

    return query.getMany();
  }

  /**
   * Upvote question (want this answered)
   */
  async upvoteQuestion(questionId: string) {
    await this.questionRepo.increment({ id: questionId }, 'upvotes', 1);
    return this.questionRepo.findOne({ where: { id: questionId } });
  }

  /**
   * Mark question as important (moderators)
   */
  async markImportant(questionId: string) {
    await this.questionRepo.update(questionId, { isImportant: true });
    return this.questionRepo.findOne({ where: { id: questionId } });
  }

  /**
   * Mark question as resolved
   */
  async markResolved(questionId: string, resolverDid: string) {
    const question = await this.questionRepo.findOne({ where: { id: questionId } });
    if (!question) throw new NotFoundException('Question not found');

    // Only asker or moderator can mark as resolved
    // TODO: Add moderator check

    await this.questionRepo.update(questionId, { status: 'resolved' });
    return this.questionRepo.findOne({ where: { id: questionId } });
  }
}
