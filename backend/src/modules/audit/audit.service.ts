import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  // ---------------------------------------------------------
  // LOG ACTION
  // ---------------------------------------------------------
  async logAction(
    action: string,
    actor: User,
    resource?: string,
    resourceId?: string,
    details?: Record<string, any>,
    ipAddress?: string,
  ) {
    const auditLog = this.auditRepo.create({
      action,
      actor,
      resource,
      resourceId,
      details: details || {},
      ipAddress,
    });

    return await this.auditRepo.save(auditLog);
  }

  // ---------------------------------------------------------
  // GET AUDIT LOGS
  // ---------------------------------------------------------
  async getAuditLogs(filter?: {
    action?: string;
    actorId?: string;
    skip?: number;
    take?: number;
  }) {
    const qb = this.auditRepo
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.actor', 'actor');

    if (filter?.action) {
      qb.andWhere('audit.action = :action', { action: filter.action });
    }

    if (filter?.actorId) {
      qb.andWhere('audit.actorId = :actorId', { actorId: filter.actorId });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 50;

    qb.orderBy('audit.createdAt', 'DESC').skip(skip).take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  // ---------------------------------------------------------
  // COMMON AUDIT ACTIONS
  // ---------------------------------------------------------

  async logUserCreated(
    actor: User,
    userId: string,
    email: string,
    ipAddress?: string,
  ) {
    return this.logAction('USER_CREATED', actor, 'User', userId, { email }, ipAddress);
  }

  async logUserUpdated(
    actor: User,
    userId: string,
    changes: Record<string, any>,
    ipAddress?: string,
  ) {
    return this.logAction(
      'USER_UPDATED',
      actor,
      'User',
      userId,
      { changes },
      ipAddress,
    );
  }

  async logUserDeleted(
    actor: User,
    userId: string,
    email: string,
    ipAddress?: string,
  ) {
    return this.logAction('USER_DELETED', actor, 'User', userId, { email }, ipAddress);
  }

  async logEmployeeApproved(
    actor: User,
    employeeId: string,
    ipAddress?: string,
  ) {
    return this.logAction(
      'EMPLOYEE_APPROVED',
      actor,
      'Employee',
      employeeId,
      {},
      ipAddress,
    );
  }

  async logEmployeeRejected(
    actor: User,
    employeeId: string,
    reason: string,
    ipAddress?: string,
  ) {
    return this.logAction(
      'EMPLOYEE_REJECTED',
      actor,
      'Employee',
      employeeId,
      { reason },
      ipAddress,
    );
  }

  async logPasswordChanged(actor: User, ipAddress?: string) {
    return this.logAction(
      'PASSWORD_CHANGED',
      actor,
      'User',
      actor.id,
      {},
      ipAddress,
    );
  }

  async logPasswordReset(actor: User, ipAddress?: string) {
    return this.logAction(
      'PASSWORD_RESET',
      actor,
      'User',
      actor.id,
      {},
      ipAddress,
    );
  }

  async logLogin(actor: User, ipAddress?: string) {
    return this.logAction('LOGIN', actor, 'User', actor.id, {}, ipAddress);
  }

  async logAppraisalCycleCreated(
    actor: User,
    cycleId: string,
    cycleName: string,
    ipAddress?: string,
  ) {
    return this.logAction(
      'APPRAISAL_CYCLE_CREATED',
      actor,
      'AppraisalCycle',
      cycleId,
      { cycleName },
      ipAddress,
    );
  }

  async logAppraisalCycleActivated(
    actor: User,
    cycleId: string,
    ipAddress?: string,
  ) {
    return this.logAction(
      'APPRAISAL_CYCLE_ACTIVATED',
      actor,
      'AppraisalCycle',
      cycleId,
      {},
      ipAddress,
    );
  }

  async logAppraisalCycleClosed(
    actor: User,
    cycleId: string,
    ipAddress?: string,
  ) {
    return this.logAction(
      'APPRAISAL_CYCLE_CLOSED',
      actor,
      'AppraisalCycle',
      cycleId,
      {},
      ipAddress,
    );
  }
}
