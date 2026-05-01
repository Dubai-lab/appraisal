import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SelfReview } from './entities/self-review.entity';
import { ManagerReview } from './entities/manager-review.entity';
import { PeerReview } from './entities/peer-review.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Appeal } from '../appeals/entities/appeal.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { Department } from '../departments/entities/department.entity';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { AppraisalCyclesModule } from '../appraisal-cycles/appraisal-cycles.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AppealsModule } from '../appeals/appeals.module';
import { FormTemplatesModule } from '../form-templates/form-templates.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SelfReview,
      ManagerReview,
      PeerReview,
      Objective,
      Employee,
      Appeal,
      Faculty,
      User,
      Department,
    ]),
    AppraisalCyclesModule,
    NotificationsModule,
    AppealsModule,
    FormTemplatesModule,
  ],
  providers: [ReviewsService],
  controllers: [ReviewsController],
  exports: [ReviewsService],
})
export class ReviewsModule {}
