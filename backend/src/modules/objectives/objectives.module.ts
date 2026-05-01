import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Objective } from './entities/objective.entity';
import { KPI } from '../kpis/entities/kpi.entity';
import { AppraisalCycle } from '../appraisal-cycles/entities/appraisal-cycle.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { ObjectivesService } from './objectives.service';
import { ObjectivesController } from './objectives.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Objective, KPI, AppraisalCycle, Employee, Department, User]),
    NotificationsModule,
  ],
  providers: [ObjectivesService],
  controllers: [ObjectivesController],
  exports: [ObjectivesService],
})
export class ObjectivesModule {}
