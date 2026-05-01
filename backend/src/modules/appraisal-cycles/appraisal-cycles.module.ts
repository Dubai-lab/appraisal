import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppraisalCycle } from './entities/appraisal-cycle.entity';
import { Department } from '../departments/entities/department.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { AppraisalCyclesService } from './appraisal-cycles.service';
import { AppraisalCyclesController } from './appraisal-cycles.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AppraisalCycle, Department, Faculty, User]),
    NotificationsModule,
  ],
  providers: [AppraisalCyclesService],
  controllers: [AppraisalCyclesController],
  exports: [AppraisalCyclesService],
})
export class AppraisalCyclesModule {}
