import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { Role } from '../roles/entities/role.entity';
import { AdminSettings } from './entities/admin-settings.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Employee,
      Department,
      Faculty,
      Attachment,
      Role,
      AdminSettings,
    ]),
    UsersModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
