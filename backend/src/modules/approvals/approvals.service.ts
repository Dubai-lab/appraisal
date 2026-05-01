import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Approval } from './entities/approval.entity';
import { ManagerReview } from 'src/modules/reviews/entities/manager-review.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { DecideApprovalDto } from './dto/decide-approval.dto';

@Injectable()
export class ApprovalsService {
  constructor(
    @InjectRepository(Approval)
    private readonly approvalRepo: Repository<Approval>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,
  ) {}

  async getPendingApprovals(
    deanUser: User,
    filters: { actionType?: string; skip: number; take: number },
  ): Promise<{ data: Approval[]; total: number }> {
    if (!deanUser.isDean && deanUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only Dean can access approvals');
    }

    const query = this.approvalRepo
      .createQueryBuilder('approval')
      .where('approval.status = :status', { status: 'pending' })
      .leftJoinAndSelect('approval.managerReview', 'mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'employee');

    if (filters.actionType) {
      query.andWhere('approval.actionType = :actionType', {
        actionType: filters.actionType,
      });
    }

    const [data, total] = await query
      .orderBy('approval.requestedAt', 'DESC')
      .skip(filters.skip)
      .take(filters.take)
      .getManyAndCount();

    return { data, total };
  }

  async getApproval(id: string): Promise<Approval> {
    const approval = await this.approvalRepo.findOne({
      where: { id },
      relations: ['managerReview', 'approvedBy'],
    });

    if (!approval) {
      throw new NotFoundException('Approval not found');
    }

    return approval;
  }

  async decideApproval(
    approvalId: string,
    dto: DecideApprovalDto,
    deanUser: User,
  ): Promise<Approval> {
    if (!deanUser.isDean && deanUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only Dean can decide approvals');
    }

    const approval = await this.approvalRepo.findOne({
      where: { id: approvalId },
      relations: ['managerReview'],
    });

    if (!approval) {
      throw new NotFoundException('Approval not found');
    }

    approval.status = dto.status as 'pending' | 'approved' | 'rejected';
    approval.approvedBy = deanUser;
    approval.decidedAt = new Date();

    if (dto.status === 'approved') {
      approval.approvalNotes = dto.approvalNotes;
    } else {
      approval.rejectionReason = dto.rejectionReason;
    }

    // Update manager review recommendation status
    if (approval.managerReview) {
      approval.managerReview.recommendationStatus =
        dto.status === 'approved' ? 'approved' : 'rejected';
      await this.managerReviewRepo.save(approval.managerReview);
    }

    return await this.approvalRepo.save(approval);
  }

  async getPendingCount(deanUser: User): Promise<{ count: number }> {
    if (!deanUser.isDean && deanUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only Dean can access this');
    }

    const count = await this.approvalRepo.count({
      where: { status: 'pending' },
    });
    return { count };
  }
}
