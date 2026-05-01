import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';

import { User } from './entities/user.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Role } from '../roles/entities/role.entity';

// Additional entities needed for user deletion
import { Notification } from '../notifications/entities/notification.entity';
import { ManagerReview } from '../reviews/entities/manager-review.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { DeanReview } from '../reviews/entities/dean-review.entity';
import { PeerReview } from '../reviews/entities/peer-review.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { Approval } from '../approvals/entities/approval.entity';
import { Appeal } from '../appeals/entities/appeal.entity';
import { MidCycleCheckin } from '../checkins/entities/mid-cycle-checkin.entity';

import { AuthModule } from '../auth/auth.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Employee,
      Department,
      Role,
      Notification,
      ManagerReview,
      Objective,
      DeanReview,
      PeerReview,
      SelfReview,
      Faculty,
      Attachment,
      AuditLog,
      Approval,
      Appeal,
      MidCycleCheckin,
    ]),
    forwardRef(() => AuthModule),
    AuditModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
