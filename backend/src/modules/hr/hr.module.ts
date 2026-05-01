import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HrService } from './hr.service';
import { HrController } from './hr.controller';

import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Employee, Department, Attachment]),
    UsersModule,
  ],
  controllers: [HrController],
  providers: [HrService],
})
export class HrModule {}
