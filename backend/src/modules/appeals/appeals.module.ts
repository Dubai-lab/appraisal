import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appeal } from './entities/appeal.entity';
import { AppealsController } from './appeals.controller';
import { AppealsService } from './appeals.service';
import { ManagerReview } from 'src/modules/reviews/entities/manager-review.entity';
import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';
import { Department } from 'src/modules/departments/entities/department.entity';
import { Faculty } from 'src/modules/faculties/entities/faculty.entity';
import { NotificationsModule } from 'src/modules/notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appeal, ManagerReview, AppraisalCycle, Department, Faculty]),
    NotificationsModule,
  ],
  controllers: [AppealsController],
  providers: [AppealsService],
  exports: [AppealsService, TypeOrmModule],
})
export class AppealsModule {}
