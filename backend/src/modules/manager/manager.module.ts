import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ManagerController } from './manager.controller';
import { ManagerService } from './manager.service';
import { MonitoringController } from './monitoring.controller';
import { MonitoringService } from './monitoring.service';

import { Employee } from '../employees/entities/employee.entity';
import { User } from '../users/entities/user.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { ManagerReview } from '../reviews/entities/manager-review.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { AppraisalCycle } from '../appraisal-cycles/entities/appraisal-cycle.entity';
import { MidCycleCheckin } from '../checkins/entities/mid-cycle-checkin.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Employee,
      User,
      Objective,
      ManagerReview,
      SelfReview,
      AppraisalCycle,
      MidCycleCheckin,
    ]),
  ],
  controllers: [ManagerController, MonitoringController],
  providers: [ManagerService, MonitoringService],
})
export class ManagerModule {}
